import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { CodeKeywordDefinition } from "ajv";
import { Ajv2020 } from "ajv/dist/2020.js";
import { _, stringify, type Code } from "ajv/dist/compile/codegen/index.js";
import standaloneCode from "ajv/dist/standalone/index.js";
import { format } from "prettier";

const SENTINEL = "https://schemas.santyr.dev/super-agent/vocab/cross-field/v1/required";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const schemaDirectory = join(root, "packages/contracts/schema");
const defaultOutput = join(root, "packages/contracts/src/generated");

type JsonObject = { [key: string]: JsonValue };
type JsonValue = boolean | null | number | string | JsonObject | JsonValue[];
interface NamedSchema {
  bytes: Buffer;
  filename: string;
  name: string;
  schema: JsonObject;
}

function argumentsFrom(argv: string[]): { check: boolean; output: string } {
  let check = false;
  let output = defaultOutput;
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === "--check") {
      check = true;
      continue;
    }
    if (argument === "--output") {
      const value = argv[index + 1];
      if (!value) throw new Error("--output requires a directory");
      output = resolve(value);
      index += 1;
      continue;
    }
    throw new Error("unknown argument: " + argument);
  }
  return { check, output };
}

function normalize(value: string): string {
  return value.replace(/\r\n?/g, "\n").replace(/\n*$/g, "") + "\n";
}

function sortJson(value: JsonValue): JsonValue {
  if (Array.isArray(value)) return value.map(sortJson);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([left], [right]) => left.localeCompare(right, "en"))
        .map(([key, entry]) => [key, sortJson(entry)])
    );
  }
  return value;
}

function canonicalJson(value: JsonValue): string {
  return normalize(JSON.stringify(sortJson(value), null, 2));
}

function digest(value: string | Uint8Array): string {
  return "sha256:" + createHash("sha256").update(value).digest("hex");
}

async function schemas(): Promise<NamedSchema[]> {
  const filenames = (await readdir(schemaDirectory))
    .filter((filename) => filename.endsWith(".schema.json"))
    .sort((left, right) => left.localeCompare(right, "en"));
  return Promise.all(
    filenames.map(async (filename) => {
      const bytes = await readFile(join(schemaDirectory, filename));
      return {
        bytes,
        filename,
        name: filename.replace(/\.schema\.json$/, ""),
        schema: sortJson(JSON.parse(bytes.toString("utf8")) as JsonValue) as JsonObject
      };
    })
  );
}

function isObject(value: JsonValue | undefined): value is JsonObject {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function localDefinition(rootSchema: JsonObject, reference: string): JsonObject | undefined {
  const prefix = "#/$defs/";
  if (!reference.startsWith(prefix) || !isObject(rootSchema.$defs)) return undefined;
  const value = rootSchema.$defs[reference.slice(prefix.length)];
  return isObject(value) ? value : undefined;
}

function key(value: string): string {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(value) ? value : JSON.stringify(value);
}

function toType(node: JsonObject, rootSchema: JsonObject, depth = 0): string {
  if (depth > 30) throw new Error("schema reference depth exceeded");
  if (typeof node.$ref === "string") {
    const definition = localDefinition(rootSchema, node.$ref);
    return definition ? toType(definition, rootSchema, depth + 1) : "unknown";
  }
  if ("const" in node) return JSON.stringify(node.const);
  if (Array.isArray(node.enum)) return node.enum.map((value) => JSON.stringify(value)).join(" | ");

  const variants = (["oneOf", "anyOf"] as const)
    .map((unionKey) => node[unionKey])
    .find(Array.isArray);
  const hasObjectShape =
    node.type === "object" || isObject(node.properties) || isObject(node.patternProperties);
  const union = Array.isArray(variants)
    ? variants
        .filter(isObject)
        .map((variant) => toType(variant, rootSchema, depth + 1))
        .join(" | ")
    : undefined;
  if (union && !hasObjectShape) return union;

  if (node.type === "array") {
    return (
      "Array<" +
      (isObject(node.items) ? toType(node.items, rootSchema, depth + 1) : "unknown") +
      ">"
    );
  }
  if (hasObjectShape) {
    const properties = isObject(node.properties) ? node.properties : {};
    const required = new Set(Array.isArray(node.required) ? node.required : []);
    const propertyTypes: string[] = [];
    const fields = Object.entries(properties)
      .sort(([left], [right]) => left.localeCompare(right, "en"))
      .filter((entry): entry is [string, JsonObject] => isObject(entry[1]))
      .map(([name, property]) => {
        const valueType = toType(property, rootSchema, depth + 1);
        propertyTypes.push(valueType);
        return "  " + key(name) + (required.has(name) ? "" : "?") + ": " + valueType + ";";
      });
    const patterns = isObject(node.patternProperties)
      ? Object.entries(node.patternProperties)
          .sort(([left], [right]) => left.localeCompare(right, "en"))
          .filter((entry): entry is [string, JsonObject] => isObject(entry[1]))
          .map(([, value]) => toType(value, rootSchema, depth + 1))
      : [];
    if (patterns.length > 0) {
      fields.push(
        "  [key: string]: " + [...new Set([...patterns, ...propertyTypes])].join(" | ") + ";"
      );
    } else if (isObject(node.additionalProperties)) {
      fields.push(
        "  [key: string]: " + toType(node.additionalProperties, rootSchema, depth + 1) + ";"
      );
    } else if (node.additionalProperties !== false) {
      fields.push("  [key: string]: unknown;");
    }
    const object =
      fields.length === 0 ? "Record<string, never>" : "{\n" + fields.join("\n") + "\n}";
    return union ? "(" + object + " & (" + union + "))" : object;
  }
  if (Array.isArray(node.type)) {
    return node.type
      .map((entry) => toType({ type: entry } as JsonObject, rootSchema, depth + 1))
      .join(" | ");
  }
  if (node.type === "boolean") return "boolean";
  if (node.type === "integer" || node.type === "number") return "number";
  if (node.type === "null") return "null";
  if (node.type === "string") return "string";
  return union ?? "unknown";
}

function typeName(title: JsonValue | undefined, fallback: string): string {
  const cleaned = (typeof title === "string" ? title : fallback).replace(/[^A-Za-z0-9_$]/g, "");
  return /^[A-Za-z_$]/.test(cleaned) ? cleaned : "Schema" + cleaned;
}

function types(schemasByName: NamedSchema[]): string {
  const declarations = schemasByName
    .filter(({ name }) => name !== "santyr-meta")
    .map(
      ({ name, schema }) =>
        "export type " + typeName(schema.title, name) + " = " + toType(schema, schema) + ";"
    );
  return normalize(
    [
      "// Generated by scripts/generate-contracts.ts. DO NOT EDIT.",
      "",
      ...declarations.flatMap((value) => [value, ""])
    ].join("\n")
  );
}

function distinctReference(): boolean {
  return true;
}
function timestampReference(): boolean {
  return true;
}
function orderedReference(): boolean {
  return true;
}
function uniqueReference(): boolean {
  return true;
}

const DISTINCT_CODE = _`function distinctProperties(value, names) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const values = names.map((name) => value[name]);
  return values.every((entry, index) => values.indexOf(entry) === index);
}`;

const TIMESTAMP_CODE = _`function exactTimestamp(value) {
  if (typeof value !== "string") return false;
  const milliseconds = Date.parse(value);
  if (!Number.isFinite(milliseconds)) return false;
  const normalized = value.length === 20 ? value.slice(0, -1) + ".000Z" : value;
  return new Date(milliseconds).toISOString() === normalized;
}`;

const ORDERED_CODE = _`function orderedProperties(value, rules) {
  function exactTimestamp(inner) {
    if (typeof inner !== "string") return false;
    const milliseconds = Date.parse(inner);
    if (!Number.isFinite(milliseconds)) return false;
    const normalized = inner.length === 20 ? inner.slice(0, -1) + ".000Z" : inner;
    return new Date(milliseconds).toISOString() === normalized;
  }
  function parseSemver(inner) {
    if (typeof inner !== "string") return undefined;
    const expression = "^(0|[1-9][0-9]*)[.](0|[1-9][0-9]*)[.](0|[1-9][0-9]*)(?:-((?:0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(?:[.](?:0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(?:[+]([0-9A-Za-z-]+(?:[.][0-9A-Za-z-]+)*))?$";
    const match = new RegExp(expression).exec(inner);
    if (!match || !match[1] || !match[2] || !match[3]) return undefined;
    return { core: [BigInt(match[1]), BigInt(match[2]), BigInt(match[3])], prerelease: match[4] === undefined ? undefined : match[4].split(".") };
  }
  function comparePrerelease(left, right) {
    if (left === undefined) return right === undefined ? 0 : 1;
    if (right === undefined) return -1;
    for (let index = 0; index < Math.min(left.length, right.length); index += 1) {
      const leftPart = left[index];
      const rightPart = right[index];
      if (leftPart === rightPart) continue;
      const leftNumeric = /^[0-9]+$/.test(leftPart);
      const rightNumeric = /^[0-9]+$/.test(rightPart);
      if (leftNumeric && rightNumeric) return BigInt(leftPart) < BigInt(rightPart) ? -1 : 1;
      if (leftNumeric !== rightNumeric) return leftNumeric ? -1 : 1;
      return leftPart < rightPart ? -1 : 1;
    }
    return Math.sign(left.length - right.length);
  }
  function compareSemver(left, right) {
    const parsedLeft = parseSemver(left);
    const parsedRight = parseSemver(right);
    if (!parsedLeft || !parsedRight) return undefined;
    for (const index of [0, 1, 2]) {
      if (parsedLeft.core[index] < parsedRight.core[index]) return -1;
      if (parsedLeft.core[index] > parsedRight.core[index]) return 1;
    }
    return comparePrerelease(parsedLeft.prerelease, parsedRight.prerelease);
  }
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  return rules.every((rule) => {
    const lower = value[rule.lowerProperty];
    const upper = value[rule.upperProperty];
    if (lower === undefined || upper === undefined) return true;
    const comparison = rule.comparator === "timestamp"
      ? exactTimestamp(lower) && exactTimestamp(upper) ? Math.sign(Date.parse(lower) - Date.parse(upper)) : undefined
      : compareSemver(lower, upper);
    return comparison !== undefined && (comparison < 0 || (rule.allowEqual && comparison === 0));
  });
}`;

const UNIQUE_CODE = _`function uniqueItemProperties(value, propertyTuples) {
  function tupleKey(names, item) {
    if (item === null || typeof item !== "object" || Array.isArray(item)) return undefined;
    const parts = [];
    for (const name of names) {
      if (!(name in item)) return undefined;
      const entry = item[name];
      if (entry === null) parts.push("null:");
      else if (typeof entry === "string") parts.push("string:" + entry.length + ":" + entry);
      else if (typeof entry === "number" && Number.isFinite(entry)) parts.push("number:" + entry);
      else if (typeof entry === "boolean") parts.push("boolean:" + entry);
      else return undefined;
    }
    return parts.join("|");
  }
  if (!Array.isArray(value)) return false;
  return propertyTuples.every((names) => {
    const seen = new Set();
    for (const item of value) {
      const tuple = tupleKey(names, item);
      if (tuple === undefined || seen.has(tuple)) return false;
      seen.add(tuple);
    }
    return true;
  });
}`;

function keyword(
  name: string,
  schemaType: "array" | "boolean",
  dataType: "array" | "object" | "string",
  reference: () => boolean,
  source: Code
): CodeKeywordDefinition {
  return {
    keyword: name,
    type: dataType,
    schemaType,
    code(context) {
      const helper = context.gen.scopeValue("func", { ref: reference, code: source });
      context.fail(_`!${helper}(${context.data}, ${stringify(context.schema)})`);
    }
  };
}

function validators(schemasByName: NamedSchema[], digests: Record<string, string>): string {
  const ajv = new Ajv2020({
    allErrors: true,
    strict: true,
    code: { esm: true, lines: true, source: true }
  });
  ajv.addKeyword(
    keyword("distinctProperties", "array", "object", distinctReference, DISTINCT_CODE)
  );
  ajv.addKeyword(
    keyword("validTimestamp", "boolean", "string", timestampReference, TIMESTAMP_CODE)
  );
  ajv.addKeyword(keyword("orderedProperties", "array", "object", orderedReference, ORDERED_CODE));
  ajv.addKeyword(keyword("uniqueItemProperties", "array", "array", uniqueReference, UNIQUE_CODE));
  ajv.addSchema(true, SENTINEL);
  const meta = schemasByName.find(({ name }) => name === "santyr-meta");
  if (!meta) throw new Error("missing Santyr meta-schema");
  ajv.addMetaSchema(meta.schema);
  for (const entry of schemasByName) {
    if (entry !== meta) ajv.addSchema(entry.schema);
  }
  const id = (name: string): string => {
    const value = schemasByName.find((entry) => entry.name === name)?.schema.$id;
    if (typeof value !== "string") throw new Error("missing schema id for " + name);
    return value;
  };
  const emitStandalone = standaloneCode as unknown as (
    instance: Ajv2020,
    references: Record<string, string>
  ) => string;
  let source = emitStandalone(ajv, {
    validateCapacity: id("capacity"),
    validateEvidence: id("evidence"),
    validateManifest: id("protocol-manifest"),
    validateTaskContract: id("task-contract"),
    validateTeamCapacity: id("team-capacity")
  });
  source = source.replace(
    /const (func[0-9]+) = require\("ajv\/dist\/runtime\/ucs2length"\)\.default;/g,
    "const $1 = (value) => Array.from(value).length;"
  );
  source = source.replace(
    /const (func[0-9]+) = require\("ajv\/dist\/runtime\/equal"\)\.default;/g,
    'const $1 = function equal(a, b) { if (a === b) return true; if (a && b && typeof a === "object" && typeof b === "object") { if (a.constructor !== b.constructor) return false; if (Array.isArray(a)) { if (a.length !== b.length) return false; for (let i = a.length; i-- !== 0;) if (!equal(a[i], b[i])) return false; return true; } if (a.constructor === RegExp) return a.source === b.source && a.flags === b.flags; if (a.valueOf !== Object.prototype.valueOf) return a.valueOf() === b.valueOf(); if (a.toString !== Object.prototype.toString) return a.toString() === b.toString(); const keys = Object.keys(a); if (keys.length !== Object.keys(b).length) return false; for (let i = keys.length; i-- !== 0;) if (!Object.prototype.hasOwnProperty.call(b, keys[i])) return false; for (let i = keys.length; i-- !== 0;) { const key = keys[i]; if (!equal(a[key], b[key])) return false; } return true; } return a !== a && b !== b; };'
  );
  if (/\brequire\s*\(/.test(source)) {
    throw new Error("standalone validators contain an unexpected runtime dependency");
  }
  return normalize(
    "/* eslint-disable @typescript-eslint/no-unused-vars, no-redeclare */\n" +
      source +
      "\nconst schemaDigests = Object.freeze(" +
      JSON.stringify(sortJson(digests), null, 2) +
      ");\nexport function schemaDigest(name) {\n" +
      "  const value = schemaDigests[name];\n" +
      '  if (value === undefined) throw new Error("unknown schema: " + name);\n' +
      "  return value;\n}\n"
  );
}

function declarations(names: string[]): string {
  const union = names.map((name) => JSON.stringify(name)).join(" | ");
  return normalize(
    "// Generated by scripts/generate-contracts.ts. DO NOT EDIT.\n" +
      'import type { CapacitySnapshot, EvidenceRecord, ProtocolManifest, TaskContract, TeamCapacityView } from "./types.js";\n\n' +
      "export interface ValidationError {\n" +
      "  instancePath: string;\n  keyword: string;\n  message?: string;\n" +
      "  params: Record<string, unknown>;\n  schemaPath: string;\n}\n\n" +
      "export interface StandaloneValidator<T> {\n" +
      "  (value: unknown): value is T;\n  errors: ValidationError[] | null;\n}\n\n" +
      "export const validateTaskContract: StandaloneValidator<TaskContract>;\n" +
      "export const validateEvidence: StandaloneValidator<EvidenceRecord>;\n" +
      "export const validateManifest: StandaloneValidator<ProtocolManifest>;\n" +
      "export const validateCapacity: StandaloneValidator<CapacitySnapshot>;\n" +
      "export const validateTeamCapacity: StandaloneValidator<TeamCapacityView>;\n" +
      "export type ContractSchemaName = " +
      union +
      ";\n" +
      "export function schemaDigest(name: ContractSchemaName): string;\n"
  );
}

async function expectedOutputs(): Promise<Map<string, string>> {
  const schemasByName = await schemas();
  const digests = Object.fromEntries(schemasByName.map(({ bytes, name }) => [name, digest(bytes)]));
  const raw = new Map([
    ["schema-digests.json", canonicalJson(digests)],
    ["types.ts", types(schemasByName)],
    ["validators.d.ts", declarations(Object.keys(digests).sort())],
    ["validators.mjs", validators(schemasByName, digests)]
  ]);
  return new Map(
    await Promise.all(
      [...raw].map(
        async ([filename, value]) =>
          [
            filename,
            await format(value, {
              endOfLine: "lf",
              printWidth: 100,
              proseWrap: "always",
              trailingComma: "none",
              parser: filename.endsWith(".json")
                ? "json"
                : filename.endsWith(".mjs")
                  ? "babel"
                  : "typescript"
            })
          ] as const
      )
    )
  );
}

async function run(): Promise<void> {
  const { check, output } = argumentsFrom(process.argv.slice(2));
  const outputs = await expectedOutputs();
  if (check) {
    const dirty: string[] = [];
    try {
      const existing = (await readdir(output)).sort((left, right) =>
        left.localeCompare(right, "en")
      );
      dirty.push(...existing.filter((filename) => !outputs.has(filename)));
    } catch {
      // Missing directories are reported by the per-output checks below.
    }
    for (const [filename, expected] of outputs) {
      let actual: string | undefined;
      try {
        actual = await readFile(join(output, filename), "utf8");
      } catch {
        actual = undefined;
      }
      if (actual !== expected) dirty.push(filename);
    }
    if (dirty.length > 0)
      throw new Error("generated contract output is dirty: " + dirty.join(", "));
    return;
  }
  await mkdir(output, { recursive: true });
  for (const [filename, value] of outputs) {
    await writeFile(join(output, filename), value, "utf8");
  }
}

await run();
