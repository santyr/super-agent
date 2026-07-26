import { Ajv2020 } from "ajv/dist/2020.js";
import santyrMeta from "../../schema/santyr-meta.schema.json" with { type: "json" };
const REQUIRED_VOCABULARY_SENTINEL =
  "https://schemas.santyr.dev/super-agent/vocab/cross-field/v1/required";

type OrderedComparator = "timestamp" | "semver";

interface OrderedPropertyRule {
  lowerProperty: string;
  upperProperty: string;
  comparator: OrderedComparator;
  allowEqual: boolean;
}

function parseTimestamp(value: unknown): number | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const milliseconds = Date.parse(value);
  if (!Number.isFinite(milliseconds)) {
    return undefined;
  }

  const normalizedInput = /\.\d{3}Z$/.test(value) ? value : value.replace(/Z$/, ".000Z");
  if (new Date(milliseconds).toISOString() !== normalizedInput) {
    return undefined;
  }

  return milliseconds;
}

function compareTimestamp(left: unknown, right: unknown): number | undefined {
  const leftMilliseconds = parseTimestamp(left);
  const rightMilliseconds = parseTimestamp(right);
  if (leftMilliseconds === undefined || rightMilliseconds === undefined) {
    return undefined;
  }

  return Math.sign(leftMilliseconds - rightMilliseconds);
}

interface ParsedSemver {
  core: [bigint, bigint, bigint];
  prerelease?: string[];
}

function parseSemver(value: unknown): ParsedSemver | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const match =
    /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9]\d*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/.exec(
      value
    );
  if (!match) {
    return undefined;
  }

  const major = match[1];
  const minor = match[2];
  const patch = match[3];
  if (major === undefined || minor === undefined || patch === undefined) {
    return undefined;
  }

  const parsed: ParsedSemver = {
    core: [BigInt(major), BigInt(minor), BigInt(patch)]
  };
  const prerelease = match[4];
  if (prerelease !== undefined) {
    parsed.prerelease = prerelease.split(".");
  }
  return parsed;
}

function comparePrerelease(left: string[] | undefined, right: string[] | undefined): number {
  if (left === undefined) {
    return right === undefined ? 0 : 1;
  }
  if (right === undefined) {
    return -1;
  }

  const sharedLength = Math.min(left.length, right.length);
  for (let index = 0; index < sharedLength; index += 1) {
    const leftPart = left[index];
    const rightPart = right[index];
    if (leftPart === undefined || rightPart === undefined) {
      return leftPart === undefined ? (rightPart === undefined ? 0 : -1) : 1;
    }

    if (leftPart === rightPart) {
      continue;
    }

    const leftNumeric = /^\d+$/.test(leftPart);
    const rightNumeric = /^\d+$/.test(rightPart);
    if (leftNumeric && rightNumeric) {
      const leftNumber = BigInt(leftPart);
      const rightNumber = BigInt(rightPart);
      return leftNumber < rightNumber ? -1 : 1;
    }
    if (leftNumeric !== rightNumeric) {
      return leftNumeric ? -1 : 1;
    }
    return leftPart < rightPart ? -1 : 1;
  }

  return Math.sign(left.length - right.length);
}

function compareSemver(left: unknown, right: unknown): number | undefined {
  const parsedLeft = parseSemver(left);
  const parsedRight = parseSemver(right);
  if (!parsedLeft || !parsedRight) {
    return undefined;
  }

  for (const index of [0, 1, 2] as const) {
    if (parsedLeft.core[index] < parsedRight.core[index]) {
      return -1;
    }
    if (parsedLeft.core[index] > parsedRight.core[index]) {
      return 1;
    }
  }

  return comparePrerelease(parsedLeft.prerelease, parsedRight.prerelease);
}

function tupleKey(propertyNames: string[], item: unknown): string | undefined {
  if (typeof item !== "object" || item === null || Array.isArray(item)) {
    return undefined;
  }

  const record = item as Record<string, unknown>;
  const parts: string[] = [];
  for (const propertyName of propertyNames) {
    if (!(propertyName in record)) {
      return undefined;
    }

    const value = record[propertyName];
    if (value === null) {
      parts.push("null:");
    } else if (typeof value === "string") {
      parts.push(`string:${value.length}:${value}`);
    } else if (typeof value === "number" && Number.isFinite(value)) {
      parts.push(`number:${value}`);
    } else if (typeof value === "boolean") {
      parts.push(`boolean:${value}`);
    } else {
      return undefined;
    }
  }

  return parts.join("|");
}

export function ajvWithSantyrVocabulary(): Ajv2020 {
  const ajv = new Ajv2020({ allErrors: true, strict: true });

  ajv.addKeyword({
    keyword: "distinctProperties",
    type: "object",
    schemaType: "array",
    metaSchema: {
      type: "array",
      items: { type: "string", minLength: 1 },
      minItems: 2,
      uniqueItems: true
    },
    validate(propertyNames: string[], data: Record<string, unknown>) {
      const values = propertyNames.map((propertyName) => data[propertyName]);
      return values.every((value, index) => values.indexOf(value) === index);
    }
  });

  ajv.addKeyword({
    keyword: "validTimestamp",
    type: "string",
    schemaType: "boolean",
    metaSchema: { const: true },
    validate(enabled: boolean, data: unknown) {
      return !enabled || parseTimestamp(data) !== undefined;
    }
  });

  ajv.addKeyword({
    keyword: "orderedProperties",
    type: "object",
    schemaType: "array",
    metaSchema: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["lowerProperty", "upperProperty", "comparator", "allowEqual"],
        properties: {
          lowerProperty: { type: "string", minLength: 1 },
          upperProperty: { type: "string", minLength: 1 },
          comparator: { enum: ["timestamp", "semver"] },
          allowEqual: { type: "boolean" }
        }
      },
      minItems: 1,
      uniqueItems: true
    },
    validate(rules: OrderedPropertyRule[], data: Record<string, unknown>) {
      return rules.every((rule) => {
        const lower = data[rule.lowerProperty];
        const upper = data[rule.upperProperty];
        if (lower === undefined || upper === undefined) {
          return true;
        }

        const comparison =
          rule.comparator === "timestamp"
            ? compareTimestamp(lower, upper)
            : compareSemver(lower, upper);
        return (
          comparison !== undefined && (comparison < 0 || (rule.allowEqual && comparison === 0))
        );
      });
    }
  });

  ajv.addKeyword({
    keyword: "uniqueItemProperties",
    type: "array",
    schemaType: "array",
    metaSchema: {
      type: "array",
      items: {
        type: "array",
        items: { type: "string", minLength: 1 },
        minItems: 1,
        uniqueItems: true
      },
      minItems: 1,
      uniqueItems: true
    },
    validate(propertyTuples: string[][], data: unknown[]) {
      return propertyTuples.every((propertyNames) => {
        const seen = new Set<string>();
        for (const item of data) {
          const key = tupleKey(propertyNames, item);
          if (key === undefined || seen.has(key)) {
            return false;
          }
          seen.add(key);
        }
        return true;
      });
    }
  });

  ajv.addSchema(true, REQUIRED_VOCABULARY_SENTINEL);
  ajv.addMetaSchema(santyrMeta);
  return ajv;
}
