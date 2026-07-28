/* eslint-disable @typescript-eslint/no-unused-vars, no-redeclare */
"use strict";
export const validateCapacity = validate22;
const schema33 = {
  $defs: {
    basisPointsValue: { maximum: 10000, minimum: 0, type: "integer" },
    knownResourceDimension: {
      additionalProperties: false,
      allOf: [
        {
          if: { properties: { unit: { const: "basis_points" } }, required: ["unit"] },
          then: {
            properties: {
              consumed: { $ref: "#/$defs/basisPointsValue" },
              limit: { $ref: "#/$defs/basisPointsValue" },
              remaining: { $ref: "#/$defs/basisPointsValue" },
              reserved: { $ref: "#/$defs/basisPointsValue" }
            }
          }
        }
      ],
      anyOf: [
        { properties: { consumed: { $ref: "#/$defs/resourceValue" } }, required: ["consumed"] },
        { properties: { remaining: { $ref: "#/$defs/resourceValue" } }, required: ["remaining"] }
      ],
      orderedProperties: [
        {
          allowEqual: false,
          comparator: "timestamp",
          lowerProperty: "windowStartedAt",
          upperProperty: "resetsAt"
        }
      ],
      properties: {
        consumed: { $ref: "#/$defs/resourceValue" },
        limit: { $ref: "#/$defs/resourceValue" },
        limitKind: { enum: ["hard", "soft"] },
        remaining: { $ref: "#/$defs/resourceValue" },
        reserved: { $ref: "#/$defs/resourceValue" },
        resetsAt: { $ref: "#/$defs/timestamp" },
        resourceId: { $ref: "#/$defs/stableId" },
        state: { const: "known" },
        unit: { $ref: "#/$defs/resourceUnit" },
        windowStartedAt: { $ref: "#/$defs/timestamp" }
      },
      required: ["resourceId", "state", "unit", "limitKind", "windowStartedAt", "resetsAt"],
      type: "object"
    },
    operationalSignal: {
      additionalProperties: false,
      properties: {
        code: {
          enum: [
            "context_pressure",
            "rate_limited",
            "repeated_tool_errors",
            "compaction_handoff_needed",
            "queue_backlog",
            "review_backlog"
          ]
        },
        observedAt: { $ref: "#/$defs/timestamp" },
        severity: { enum: ["low", "medium", "high"] },
        state: { enum: ["active", "cleared"] }
      },
      required: ["code", "state", "severity", "observedAt"],
      type: "object"
    },
    resourceDimension: {
      oneOf: [
        { $ref: "#/$defs/knownResourceDimension" },
        { $ref: "#/$defs/unknownResourceDimension" }
      ],
      title: "ResourceDimension"
    },
    resourceUnit: {
      enum: ["tokens", "requests", "usd_micros", "milliseconds", "bytes", "jobs", "basis_points"]
    },
    resourceValue: { minimum: 0, type: "integer" },
    stableId: { pattern: "^[a-z][a-z0-9_-]{2,127}$", type: "string" },
    timestamp: {
      pattern:
        "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$",
      type: "string",
      validTimestamp: true
    },
    unknownResourceDimension: {
      additionalProperties: false,
      properties: {
        resourceId: { $ref: "#/$defs/stableId" },
        state: { const: "unknown" },
        unit: { $ref: "#/$defs/resourceUnit" },
        warningCode: {
          enum: [
            "ambiguous",
            "format_drift",
            "parser_error",
            "query_timeout",
            "sensitive_output",
            "stale_source",
            "truncated_output",
            "unsupported"
          ]
        }
      },
      required: ["resourceId", "state", "unit"],
      type: "object"
    }
  },
  $id: "https://schemas.santyr.dev/super-agent/capacity/v1",
  $schema: "https://schemas.santyr.dev/super-agent/meta/2020-12",
  additionalProperties: false,
  allOf: [
    {
      else: {
        properties: {
          dimensions: { items: { $ref: "#/$defs/unknownResourceDimension" }, type: "array" },
          warningCodes: { minItems: 1, type: "array" }
        }
      },
      if: { properties: { state: { const: "known" } }, required: ["state"] },
      then: {
        properties: {
          dimensions: {
            items: { $ref: "#/$defs/knownResourceDimension" },
            minItems: 1,
            type: "array"
          },
          warningCodes: { maxItems: 0, type: "array" }
        }
      }
    }
  ],
  orderedProperties: [
    {
      allowEqual: true,
      comparator: "timestamp",
      lowerProperty: "sourceTimestamp",
      upperProperty: "observedAt"
    },
    {
      allowEqual: false,
      comparator: "timestamp",
      lowerProperty: "observedAt",
      upperProperty: "expiresAt"
    }
  ],
  properties: {
    actorId: { $ref: "#/$defs/stableId" },
    adapterId: { $ref: "#/$defs/stableId" },
    capabilityVersion: { pattern: "^[a-z][a-z0-9_.-]{2,127}$", type: "string" },
    capacityPoolId: { $ref: "#/$defs/stableId" },
    confidence: { maximum: 1, minimum: 0, type: "number" },
    dimensions: {
      items: { $ref: "#/$defs/resourceDimension" },
      type: "array",
      uniqueItemProperties: [["resourceId"]],
      uniqueItems: true
    },
    expiresAt: { $ref: "#/$defs/timestamp" },
    measurementSource: { enum: ["provider_observed", "runtime_observed", "self_reported"] },
    observedAt: { $ref: "#/$defs/timestamp" },
    operationalSignals: {
      items: { $ref: "#/$defs/operationalSignal" },
      maxItems: 16,
      type: "array",
      uniqueItemProperties: [["code"]]
    },
    parserVersion: { pattern: "^[a-z][a-z0-9_.-]{2,127}$", type: "string" },
    queryTimeoutMilliseconds: { minimum: 1, type: "integer" },
    snapshotId: { $ref: "#/$defs/stableId" },
    sourceTimestamp: { $ref: "#/$defs/timestamp" },
    state: { enum: ["known", "unknown"] },
    warningCodes: {
      items: {
        enum: [
          "ambiguous",
          "format_drift",
          "parser_error",
          "query_timeout",
          "sensitive_output",
          "stale_source",
          "truncated_output",
          "unsupported"
        ]
      },
      type: "array",
      uniqueItems: true
    }
  },
  required: [
    "snapshotId",
    "actorId",
    "adapterId",
    "capabilityVersion",
    "state",
    "capacityPoolId",
    "measurementSource",
    "confidence",
    "operationalSignals",
    "dimensions",
    "observedAt",
    "sourceTimestamp",
    "expiresAt",
    "queryTimeoutMilliseconds",
    "parserVersion",
    "warningCodes"
  ],
  title: "CapacitySnapshot",
  type: "object"
};
const schema46 = { pattern: "^[a-z][a-z0-9_-]{2,127}$", type: "string" };
const schema45 = {
  pattern:
    "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$",
  type: "string",
  validTimestamp: true
};
const schema34 = {
  additionalProperties: false,
  allOf: [
    {
      if: { properties: { unit: { const: "basis_points" } }, required: ["unit"] },
      then: {
        properties: {
          consumed: { $ref: "#/$defs/basisPointsValue" },
          limit: { $ref: "#/$defs/basisPointsValue" },
          remaining: { $ref: "#/$defs/basisPointsValue" },
          reserved: { $ref: "#/$defs/basisPointsValue" }
        }
      }
    }
  ],
  anyOf: [
    { properties: { consumed: { $ref: "#/$defs/resourceValue" } }, required: ["consumed"] },
    { properties: { remaining: { $ref: "#/$defs/resourceValue" } }, required: ["remaining"] }
  ],
  orderedProperties: [
    {
      allowEqual: false,
      comparator: "timestamp",
      lowerProperty: "windowStartedAt",
      upperProperty: "resetsAt"
    }
  ],
  properties: {
    consumed: { $ref: "#/$defs/resourceValue" },
    limit: { $ref: "#/$defs/resourceValue" },
    limitKind: { enum: ["hard", "soft"] },
    remaining: { $ref: "#/$defs/resourceValue" },
    reserved: { $ref: "#/$defs/resourceValue" },
    resetsAt: { $ref: "#/$defs/timestamp" },
    resourceId: { $ref: "#/$defs/stableId" },
    state: { const: "known" },
    unit: { $ref: "#/$defs/resourceUnit" },
    windowStartedAt: { $ref: "#/$defs/timestamp" }
  },
  required: ["resourceId", "state", "unit", "limitKind", "windowStartedAt", "resetsAt"],
  type: "object"
};
const schema35 = { minimum: 0, type: "integer" };
const schema37 = { maximum: 10000, minimum: 0, type: "integer" };
const schema47 = {
  enum: ["tokens", "requests", "usd_micros", "milliseconds", "bytes", "jobs", "basis_points"]
};
const func7 = Object.prototype.hasOwnProperty;
const func8 = function exactTimestamp(value) {
  if (typeof value !== "string") return false;
  const milliseconds = Date.parse(value);
  if (!Number.isFinite(milliseconds)) return false;
  const normalized = value.length === 20 ? value.slice(0, -1) + ".000Z" : value;
  return new Date(milliseconds).toISOString() === normalized;
};
const func10 = function orderedProperties(value, rules) {
  function exactTimestamp(inner) {
    if (typeof inner !== "string") return false;
    const milliseconds = Date.parse(inner);
    if (!Number.isFinite(milliseconds)) return false;
    const normalized = inner.length === 20 ? inner.slice(0, -1) + ".000Z" : inner;
    return new Date(milliseconds).toISOString() === normalized;
  }
  function parseSemver(inner) {
    if (typeof inner !== "string") return undefined;
    const expression =
      "^(0|[1-9][0-9]*)[.](0|[1-9][0-9]*)[.](0|[1-9][0-9]*)(?:-((?:0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(?:[.](?:0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(?:[+]([0-9A-Za-z-]+(?:[.][0-9A-Za-z-]+)*))?$";
    const match = new RegExp(expression).exec(inner);
    if (!match || !match[1] || !match[2] || !match[3]) return undefined;
    return {
      core: [BigInt(match[1]), BigInt(match[2]), BigInt(match[3])],
      prerelease: match[4] === undefined ? undefined : match[4].split(".")
    };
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
    const comparison =
      rule.comparator === "timestamp"
        ? exactTimestamp(lower) && exactTimestamp(upper)
          ? Math.sign(Date.parse(lower) - Date.parse(upper))
          : undefined
        : compareSemver(lower, upper);
    return comparison !== undefined && (comparison < 0 || (rule.allowEqual && comparison === 0));
  });
};
const pattern4 = new RegExp(
  "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$",
  "u"
);
const pattern5 = new RegExp("^[a-z][a-z0-9_-]{2,127}$", "u");

function validate23(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}
) {
  let vErrors = null;
  let errors = 0;
  const evaluated0 = validate23.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = undefined;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = undefined;
  }
  const _errs1 = errors;
  let valid0 = false;
  const _errs2 = errors;
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.consumed === undefined) {
      const err0 = {
        instancePath,
        schemaPath: "#/anyOf/0/required",
        keyword: "required",
        params: { missingProperty: "consumed" },
        message: "must have required property '" + "consumed" + "'"
      };
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    }
    if (data.consumed !== undefined) {
      let data0 = data.consumed;
      if (!(typeof data0 == "number" && !(data0 % 1) && !isNaN(data0) && isFinite(data0))) {
        const err1 = {
          instancePath: instancePath + "/consumed",
          schemaPath: "#/$defs/resourceValue/type",
          keyword: "type",
          params: { type: "integer" },
          message: "must be integer"
        };
        if (vErrors === null) {
          vErrors = [err1];
        } else {
          vErrors.push(err1);
        }
        errors++;
      }
      if (typeof data0 == "number" && isFinite(data0)) {
        if (data0 < 0 || isNaN(data0)) {
          const err2 = {
            instancePath: instancePath + "/consumed",
            schemaPath: "#/$defs/resourceValue/minimum",
            keyword: "minimum",
            params: { comparison: ">=", limit: 0 },
            message: "must be >= 0"
          };
          if (vErrors === null) {
            vErrors = [err2];
          } else {
            vErrors.push(err2);
          }
          errors++;
        }
      }
    }
  }
  var _valid0 = _errs2 === errors;
  valid0 = valid0 || _valid0;
  if (_valid0) {
    var props0 = {};
    props0.consumed = true;
  }
  const _errs6 = errors;
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.remaining === undefined) {
      const err3 = {
        instancePath,
        schemaPath: "#/anyOf/1/required",
        keyword: "required",
        params: { missingProperty: "remaining" },
        message: "must have required property '" + "remaining" + "'"
      };
      if (vErrors === null) {
        vErrors = [err3];
      } else {
        vErrors.push(err3);
      }
      errors++;
    }
    if (data.remaining !== undefined) {
      let data1 = data.remaining;
      if (!(typeof data1 == "number" && !(data1 % 1) && !isNaN(data1) && isFinite(data1))) {
        const err4 = {
          instancePath: instancePath + "/remaining",
          schemaPath: "#/$defs/resourceValue/type",
          keyword: "type",
          params: { type: "integer" },
          message: "must be integer"
        };
        if (vErrors === null) {
          vErrors = [err4];
        } else {
          vErrors.push(err4);
        }
        errors++;
      }
      if (typeof data1 == "number" && isFinite(data1)) {
        if (data1 < 0 || isNaN(data1)) {
          const err5 = {
            instancePath: instancePath + "/remaining",
            schemaPath: "#/$defs/resourceValue/minimum",
            keyword: "minimum",
            params: { comparison: ">=", limit: 0 },
            message: "must be >= 0"
          };
          if (vErrors === null) {
            vErrors = [err5];
          } else {
            vErrors.push(err5);
          }
          errors++;
        }
      }
    }
  }
  var _valid0 = _errs6 === errors;
  valid0 = valid0 || _valid0;
  if (_valid0) {
    if (props0 !== true) {
      props0 = props0 || {};
      props0.remaining = true;
    }
  }
  if (!valid0) {
    const err6 = {
      instancePath,
      schemaPath: "#/anyOf",
      keyword: "anyOf",
      params: {},
      message: "must match a schema in anyOf"
    };
    if (vErrors === null) {
      vErrors = [err6];
    } else {
      vErrors.push(err6);
    }
    errors++;
  } else {
    errors = _errs1;
    if (vErrors !== null) {
      if (_errs1) {
        vErrors.length = _errs1;
      } else {
        vErrors = null;
      }
    }
  }
  const _errs11 = errors;
  let valid6 = true;
  const _errs12 = errors;
  if (data && typeof data == "object" && !Array.isArray(data)) {
    let missing0;
    if (data.unit === undefined && (missing0 = "unit")) {
      const err7 = {};
      if (vErrors === null) {
        vErrors = [err7];
      } else {
        vErrors.push(err7);
      }
      errors++;
    } else {
      if (data.unit !== undefined) {
        if ("basis_points" !== data.unit) {
          const err8 = {};
          if (vErrors === null) {
            vErrors = [err8];
          } else {
            vErrors.push(err8);
          }
          errors++;
        }
      }
    }
  }
  var _valid1 = _errs12 === errors;
  errors = _errs11;
  if (vErrors !== null) {
    if (_errs11) {
      vErrors.length = _errs11;
    } else {
      vErrors = null;
    }
  }
  if (_valid1) {
    const _errs14 = errors;
    if (data && typeof data == "object" && !Array.isArray(data)) {
      if (data.consumed !== undefined) {
        let data3 = data.consumed;
        if (!(typeof data3 == "number" && !(data3 % 1) && !isNaN(data3) && isFinite(data3))) {
          const err9 = {
            instancePath: instancePath + "/consumed",
            schemaPath: "#/$defs/basisPointsValue/type",
            keyword: "type",
            params: { type: "integer" },
            message: "must be integer"
          };
          if (vErrors === null) {
            vErrors = [err9];
          } else {
            vErrors.push(err9);
          }
          errors++;
        }
        if (typeof data3 == "number" && isFinite(data3)) {
          if (data3 > 10000 || isNaN(data3)) {
            const err10 = {
              instancePath: instancePath + "/consumed",
              schemaPath: "#/$defs/basisPointsValue/maximum",
              keyword: "maximum",
              params: { comparison: "<=", limit: 10000 },
              message: "must be <= 10000"
            };
            if (vErrors === null) {
              vErrors = [err10];
            } else {
              vErrors.push(err10);
            }
            errors++;
          }
          if (data3 < 0 || isNaN(data3)) {
            const err11 = {
              instancePath: instancePath + "/consumed",
              schemaPath: "#/$defs/basisPointsValue/minimum",
              keyword: "minimum",
              params: { comparison: ">=", limit: 0 },
              message: "must be >= 0"
            };
            if (vErrors === null) {
              vErrors = [err11];
            } else {
              vErrors.push(err11);
            }
            errors++;
          }
        }
      }
      if (data.limit !== undefined) {
        let data4 = data.limit;
        if (!(typeof data4 == "number" && !(data4 % 1) && !isNaN(data4) && isFinite(data4))) {
          const err12 = {
            instancePath: instancePath + "/limit",
            schemaPath: "#/$defs/basisPointsValue/type",
            keyword: "type",
            params: { type: "integer" },
            message: "must be integer"
          };
          if (vErrors === null) {
            vErrors = [err12];
          } else {
            vErrors.push(err12);
          }
          errors++;
        }
        if (typeof data4 == "number" && isFinite(data4)) {
          if (data4 > 10000 || isNaN(data4)) {
            const err13 = {
              instancePath: instancePath + "/limit",
              schemaPath: "#/$defs/basisPointsValue/maximum",
              keyword: "maximum",
              params: { comparison: "<=", limit: 10000 },
              message: "must be <= 10000"
            };
            if (vErrors === null) {
              vErrors = [err13];
            } else {
              vErrors.push(err13);
            }
            errors++;
          }
          if (data4 < 0 || isNaN(data4)) {
            const err14 = {
              instancePath: instancePath + "/limit",
              schemaPath: "#/$defs/basisPointsValue/minimum",
              keyword: "minimum",
              params: { comparison: ">=", limit: 0 },
              message: "must be >= 0"
            };
            if (vErrors === null) {
              vErrors = [err14];
            } else {
              vErrors.push(err14);
            }
            errors++;
          }
        }
      }
      if (data.remaining !== undefined) {
        let data5 = data.remaining;
        if (!(typeof data5 == "number" && !(data5 % 1) && !isNaN(data5) && isFinite(data5))) {
          const err15 = {
            instancePath: instancePath + "/remaining",
            schemaPath: "#/$defs/basisPointsValue/type",
            keyword: "type",
            params: { type: "integer" },
            message: "must be integer"
          };
          if (vErrors === null) {
            vErrors = [err15];
          } else {
            vErrors.push(err15);
          }
          errors++;
        }
        if (typeof data5 == "number" && isFinite(data5)) {
          if (data5 > 10000 || isNaN(data5)) {
            const err16 = {
              instancePath: instancePath + "/remaining",
              schemaPath: "#/$defs/basisPointsValue/maximum",
              keyword: "maximum",
              params: { comparison: "<=", limit: 10000 },
              message: "must be <= 10000"
            };
            if (vErrors === null) {
              vErrors = [err16];
            } else {
              vErrors.push(err16);
            }
            errors++;
          }
          if (data5 < 0 || isNaN(data5)) {
            const err17 = {
              instancePath: instancePath + "/remaining",
              schemaPath: "#/$defs/basisPointsValue/minimum",
              keyword: "minimum",
              params: { comparison: ">=", limit: 0 },
              message: "must be >= 0"
            };
            if (vErrors === null) {
              vErrors = [err17];
            } else {
              vErrors.push(err17);
            }
            errors++;
          }
        }
      }
      if (data.reserved !== undefined) {
        let data6 = data.reserved;
        if (!(typeof data6 == "number" && !(data6 % 1) && !isNaN(data6) && isFinite(data6))) {
          const err18 = {
            instancePath: instancePath + "/reserved",
            schemaPath: "#/$defs/basisPointsValue/type",
            keyword: "type",
            params: { type: "integer" },
            message: "must be integer"
          };
          if (vErrors === null) {
            vErrors = [err18];
          } else {
            vErrors.push(err18);
          }
          errors++;
        }
        if (typeof data6 == "number" && isFinite(data6)) {
          if (data6 > 10000 || isNaN(data6)) {
            const err19 = {
              instancePath: instancePath + "/reserved",
              schemaPath: "#/$defs/basisPointsValue/maximum",
              keyword: "maximum",
              params: { comparison: "<=", limit: 10000 },
              message: "must be <= 10000"
            };
            if (vErrors === null) {
              vErrors = [err19];
            } else {
              vErrors.push(err19);
            }
            errors++;
          }
          if (data6 < 0 || isNaN(data6)) {
            const err20 = {
              instancePath: instancePath + "/reserved",
              schemaPath: "#/$defs/basisPointsValue/minimum",
              keyword: "minimum",
              params: { comparison: ">=", limit: 0 },
              message: "must be >= 0"
            };
            if (vErrors === null) {
              vErrors = [err20];
            } else {
              vErrors.push(err20);
            }
            errors++;
          }
        }
      }
    }
    var _valid1 = _errs14 === errors;
    valid6 = _valid1;
    if (valid6) {
      var props1 = {};
      props1.consumed = true;
      props1.limit = true;
      props1.remaining = true;
      props1.reserved = true;
      props1.unit = true;
    }
  }
  if (!valid6) {
    const err21 = {
      instancePath,
      schemaPath: "#/allOf/0/if",
      keyword: "if",
      params: { failingKeyword: "then" },
      message: 'must match "then" schema'
    };
    if (vErrors === null) {
      vErrors = [err21];
    } else {
      vErrors.push(err21);
    }
    errors++;
  }
  if (props0 !== true && props1 !== undefined) {
    if (props1 === true) {
      props0 = true;
    } else {
      props0 = props0 || {};
      Object.assign(props0, props1);
    }
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.resourceId === undefined) {
      const err22 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "resourceId" },
        message: "must have required property '" + "resourceId" + "'"
      };
      if (vErrors === null) {
        vErrors = [err22];
      } else {
        vErrors.push(err22);
      }
      errors++;
    }
    if (data.state === undefined) {
      const err23 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "state" },
        message: "must have required property '" + "state" + "'"
      };
      if (vErrors === null) {
        vErrors = [err23];
      } else {
        vErrors.push(err23);
      }
      errors++;
    }
    if (data.unit === undefined) {
      const err24 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "unit" },
        message: "must have required property '" + "unit" + "'"
      };
      if (vErrors === null) {
        vErrors = [err24];
      } else {
        vErrors.push(err24);
      }
      errors++;
    }
    if (data.limitKind === undefined) {
      const err25 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "limitKind" },
        message: "must have required property '" + "limitKind" + "'"
      };
      if (vErrors === null) {
        vErrors = [err25];
      } else {
        vErrors.push(err25);
      }
      errors++;
    }
    if (data.windowStartedAt === undefined) {
      const err26 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "windowStartedAt" },
        message: "must have required property '" + "windowStartedAt" + "'"
      };
      if (vErrors === null) {
        vErrors = [err26];
      } else {
        vErrors.push(err26);
      }
      errors++;
    }
    if (data.resetsAt === undefined) {
      const err27 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "resetsAt" },
        message: "must have required property '" + "resetsAt" + "'"
      };
      if (vErrors === null) {
        vErrors = [err27];
      } else {
        vErrors.push(err27);
      }
      errors++;
    }
    for (const key0 in data) {
      if (!func7.call(schema34.properties, key0)) {
        const err28 = {
          instancePath,
          schemaPath: "#/additionalProperties",
          keyword: "additionalProperties",
          params: { additionalProperty: key0 },
          message: "must NOT have additional properties"
        };
        if (vErrors === null) {
          vErrors = [err28];
        } else {
          vErrors.push(err28);
        }
        errors++;
      }
    }
    if (data.consumed !== undefined) {
      let data7 = data.consumed;
      if (!(typeof data7 == "number" && !(data7 % 1) && !isNaN(data7) && isFinite(data7))) {
        const err29 = {
          instancePath: instancePath + "/consumed",
          schemaPath: "#/$defs/resourceValue/type",
          keyword: "type",
          params: { type: "integer" },
          message: "must be integer"
        };
        if (vErrors === null) {
          vErrors = [err29];
        } else {
          vErrors.push(err29);
        }
        errors++;
      }
      if (typeof data7 == "number" && isFinite(data7)) {
        if (data7 < 0 || isNaN(data7)) {
          const err30 = {
            instancePath: instancePath + "/consumed",
            schemaPath: "#/$defs/resourceValue/minimum",
            keyword: "minimum",
            params: { comparison: ">=", limit: 0 },
            message: "must be >= 0"
          };
          if (vErrors === null) {
            vErrors = [err30];
          } else {
            vErrors.push(err30);
          }
          errors++;
        }
      }
    }
    if (data.limit !== undefined) {
      let data8 = data.limit;
      if (!(typeof data8 == "number" && !(data8 % 1) && !isNaN(data8) && isFinite(data8))) {
        const err31 = {
          instancePath: instancePath + "/limit",
          schemaPath: "#/$defs/resourceValue/type",
          keyword: "type",
          params: { type: "integer" },
          message: "must be integer"
        };
        if (vErrors === null) {
          vErrors = [err31];
        } else {
          vErrors.push(err31);
        }
        errors++;
      }
      if (typeof data8 == "number" && isFinite(data8)) {
        if (data8 < 0 || isNaN(data8)) {
          const err32 = {
            instancePath: instancePath + "/limit",
            schemaPath: "#/$defs/resourceValue/minimum",
            keyword: "minimum",
            params: { comparison: ">=", limit: 0 },
            message: "must be >= 0"
          };
          if (vErrors === null) {
            vErrors = [err32];
          } else {
            vErrors.push(err32);
          }
          errors++;
        }
      }
    }
    if (data.limitKind !== undefined) {
      let data9 = data.limitKind;
      if (!(data9 === "hard" || data9 === "soft")) {
        const err33 = {
          instancePath: instancePath + "/limitKind",
          schemaPath: "#/properties/limitKind/enum",
          keyword: "enum",
          params: { allowedValues: schema34.properties.limitKind.enum },
          message: "must be equal to one of the allowed values"
        };
        if (vErrors === null) {
          vErrors = [err33];
        } else {
          vErrors.push(err33);
        }
        errors++;
      }
    }
    if (data.remaining !== undefined) {
      let data10 = data.remaining;
      if (!(typeof data10 == "number" && !(data10 % 1) && !isNaN(data10) && isFinite(data10))) {
        const err34 = {
          instancePath: instancePath + "/remaining",
          schemaPath: "#/$defs/resourceValue/type",
          keyword: "type",
          params: { type: "integer" },
          message: "must be integer"
        };
        if (vErrors === null) {
          vErrors = [err34];
        } else {
          vErrors.push(err34);
        }
        errors++;
      }
      if (typeof data10 == "number" && isFinite(data10)) {
        if (data10 < 0 || isNaN(data10)) {
          const err35 = {
            instancePath: instancePath + "/remaining",
            schemaPath: "#/$defs/resourceValue/minimum",
            keyword: "minimum",
            params: { comparison: ">=", limit: 0 },
            message: "must be >= 0"
          };
          if (vErrors === null) {
            vErrors = [err35];
          } else {
            vErrors.push(err35);
          }
          errors++;
        }
      }
    }
    if (data.reserved !== undefined) {
      let data11 = data.reserved;
      if (!(typeof data11 == "number" && !(data11 % 1) && !isNaN(data11) && isFinite(data11))) {
        const err36 = {
          instancePath: instancePath + "/reserved",
          schemaPath: "#/$defs/resourceValue/type",
          keyword: "type",
          params: { type: "integer" },
          message: "must be integer"
        };
        if (vErrors === null) {
          vErrors = [err36];
        } else {
          vErrors.push(err36);
        }
        errors++;
      }
      if (typeof data11 == "number" && isFinite(data11)) {
        if (data11 < 0 || isNaN(data11)) {
          const err37 = {
            instancePath: instancePath + "/reserved",
            schemaPath: "#/$defs/resourceValue/minimum",
            keyword: "minimum",
            params: { comparison: ">=", limit: 0 },
            message: "must be >= 0"
          };
          if (vErrors === null) {
            vErrors = [err37];
          } else {
            vErrors.push(err37);
          }
          errors++;
        }
      }
    }
    if (data.resetsAt !== undefined) {
      let data12 = data.resetsAt;
      if (typeof data12 === "string") {
        if (!pattern4.test(data12)) {
          const err38 = {
            instancePath: instancePath + "/resetsAt",
            schemaPath: "#/$defs/timestamp/pattern",
            keyword: "pattern",
            params: {
              pattern:
                "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$"
            },
            message:
              'must match pattern "' +
              "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$" +
              '"'
          };
          if (vErrors === null) {
            vErrors = [err38];
          } else {
            vErrors.push(err38);
          }
          errors++;
        }
        if (!func8(data12, true)) {
          const err39 = {
            instancePath: instancePath + "/resetsAt",
            schemaPath: "#/$defs/timestamp/validTimestamp",
            keyword: "validTimestamp",
            params: {},
            message: 'must pass "validTimestamp" keyword validation'
          };
          if (vErrors === null) {
            vErrors = [err39];
          } else {
            vErrors.push(err39);
          }
          errors++;
        }
      } else {
        const err40 = {
          instancePath: instancePath + "/resetsAt",
          schemaPath: "#/$defs/timestamp/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err40];
        } else {
          vErrors.push(err40);
        }
        errors++;
      }
    }
    if (data.resourceId !== undefined) {
      let data13 = data.resourceId;
      if (typeof data13 === "string") {
        if (!pattern5.test(data13)) {
          const err41 = {
            instancePath: instancePath + "/resourceId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err41];
          } else {
            vErrors.push(err41);
          }
          errors++;
        }
      } else {
        const err42 = {
          instancePath: instancePath + "/resourceId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err42];
        } else {
          vErrors.push(err42);
        }
        errors++;
      }
    }
    if (data.state !== undefined) {
      if ("known" !== data.state) {
        const err43 = {
          instancePath: instancePath + "/state",
          schemaPath: "#/properties/state/const",
          keyword: "const",
          params: { allowedValue: "known" },
          message: "must be equal to constant"
        };
        if (vErrors === null) {
          vErrors = [err43];
        } else {
          vErrors.push(err43);
        }
        errors++;
      }
    }
    if (data.unit !== undefined) {
      let data15 = data.unit;
      if (!(
        data15 === "tokens" ||
        data15 === "requests" ||
        data15 === "usd_micros" ||
        data15 === "milliseconds" ||
        data15 === "bytes" ||
        data15 === "jobs" ||
        data15 === "basis_points"
      )) {
        const err44 = {
          instancePath: instancePath + "/unit",
          schemaPath: "#/$defs/resourceUnit/enum",
          keyword: "enum",
          params: { allowedValues: schema47.enum },
          message: "must be equal to one of the allowed values"
        };
        if (vErrors === null) {
          vErrors = [err44];
        } else {
          vErrors.push(err44);
        }
        errors++;
      }
    }
    if (data.windowStartedAt !== undefined) {
      let data16 = data.windowStartedAt;
      if (typeof data16 === "string") {
        if (!pattern4.test(data16)) {
          const err45 = {
            instancePath: instancePath + "/windowStartedAt",
            schemaPath: "#/$defs/timestamp/pattern",
            keyword: "pattern",
            params: {
              pattern:
                "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$"
            },
            message:
              'must match pattern "' +
              "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$" +
              '"'
          };
          if (vErrors === null) {
            vErrors = [err45];
          } else {
            vErrors.push(err45);
          }
          errors++;
        }
        if (!func8(data16, true)) {
          const err46 = {
            instancePath: instancePath + "/windowStartedAt",
            schemaPath: "#/$defs/timestamp/validTimestamp",
            keyword: "validTimestamp",
            params: {},
            message: 'must pass "validTimestamp" keyword validation'
          };
          if (vErrors === null) {
            vErrors = [err46];
          } else {
            vErrors.push(err46);
          }
          errors++;
        }
      } else {
        const err47 = {
          instancePath: instancePath + "/windowStartedAt",
          schemaPath: "#/$defs/timestamp/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err47];
        } else {
          vErrors.push(err47);
        }
        errors++;
      }
    }
    if (
      !func10(data, [
        {
          allowEqual: false,
          comparator: "timestamp",
          lowerProperty: "windowStartedAt",
          upperProperty: "resetsAt"
        }
      ])
    ) {
      const err48 = {
        instancePath,
        schemaPath: "#/orderedProperties",
        keyword: "orderedProperties",
        params: {},
        message: 'must pass "orderedProperties" keyword validation'
      };
      if (vErrors === null) {
        vErrors = [err48];
      } else {
        vErrors.push(err48);
      }
      errors++;
    }
  } else {
    const err49 = {
      instancePath,
      schemaPath: "#/type",
      keyword: "type",
      params: { type: "object" },
      message: "must be object"
    };
    if (vErrors === null) {
      vErrors = [err49];
    } else {
      vErrors.push(err49);
    }
    errors++;
  }
  validate23.errors = vErrors;
  return errors === 0;
}
validate23.evaluated = { props: true, dynamicProps: false, dynamicItems: false };

const schema49 = {
  additionalProperties: false,
  properties: {
    resourceId: { $ref: "#/$defs/stableId" },
    state: { const: "unknown" },
    unit: { $ref: "#/$defs/resourceUnit" },
    warningCode: {
      enum: [
        "ambiguous",
        "format_drift",
        "parser_error",
        "query_timeout",
        "sensitive_output",
        "stale_source",
        "truncated_output",
        "unsupported"
      ]
    }
  },
  required: ["resourceId", "state", "unit"],
  type: "object"
};

function validate25(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}
) {
  let vErrors = null;
  let errors = 0;
  const evaluated0 = validate25.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = undefined;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = undefined;
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.resourceId === undefined) {
      const err0 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "resourceId" },
        message: "must have required property '" + "resourceId" + "'"
      };
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    }
    if (data.state === undefined) {
      const err1 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "state" },
        message: "must have required property '" + "state" + "'"
      };
      if (vErrors === null) {
        vErrors = [err1];
      } else {
        vErrors.push(err1);
      }
      errors++;
    }
    if (data.unit === undefined) {
      const err2 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "unit" },
        message: "must have required property '" + "unit" + "'"
      };
      if (vErrors === null) {
        vErrors = [err2];
      } else {
        vErrors.push(err2);
      }
      errors++;
    }
    for (const key0 in data) {
      if (!(
        key0 === "resourceId" ||
        key0 === "state" ||
        key0 === "unit" ||
        key0 === "warningCode"
      )) {
        const err3 = {
          instancePath,
          schemaPath: "#/additionalProperties",
          keyword: "additionalProperties",
          params: { additionalProperty: key0 },
          message: "must NOT have additional properties"
        };
        if (vErrors === null) {
          vErrors = [err3];
        } else {
          vErrors.push(err3);
        }
        errors++;
      }
    }
    if (data.resourceId !== undefined) {
      let data0 = data.resourceId;
      if (typeof data0 === "string") {
        if (!pattern5.test(data0)) {
          const err4 = {
            instancePath: instancePath + "/resourceId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err4];
          } else {
            vErrors.push(err4);
          }
          errors++;
        }
      } else {
        const err5 = {
          instancePath: instancePath + "/resourceId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err5];
        } else {
          vErrors.push(err5);
        }
        errors++;
      }
    }
    if (data.state !== undefined) {
      if ("unknown" !== data.state) {
        const err6 = {
          instancePath: instancePath + "/state",
          schemaPath: "#/properties/state/const",
          keyword: "const",
          params: { allowedValue: "unknown" },
          message: "must be equal to constant"
        };
        if (vErrors === null) {
          vErrors = [err6];
        } else {
          vErrors.push(err6);
        }
        errors++;
      }
    }
    if (data.unit !== undefined) {
      let data2 = data.unit;
      if (!(
        data2 === "tokens" ||
        data2 === "requests" ||
        data2 === "usd_micros" ||
        data2 === "milliseconds" ||
        data2 === "bytes" ||
        data2 === "jobs" ||
        data2 === "basis_points"
      )) {
        const err7 = {
          instancePath: instancePath + "/unit",
          schemaPath: "#/$defs/resourceUnit/enum",
          keyword: "enum",
          params: { allowedValues: schema47.enum },
          message: "must be equal to one of the allowed values"
        };
        if (vErrors === null) {
          vErrors = [err7];
        } else {
          vErrors.push(err7);
        }
        errors++;
      }
    }
    if (data.warningCode !== undefined) {
      let data3 = data.warningCode;
      if (!(
        data3 === "ambiguous" ||
        data3 === "format_drift" ||
        data3 === "parser_error" ||
        data3 === "query_timeout" ||
        data3 === "sensitive_output" ||
        data3 === "stale_source" ||
        data3 === "truncated_output" ||
        data3 === "unsupported"
      )) {
        const err8 = {
          instancePath: instancePath + "/warningCode",
          schemaPath: "#/properties/warningCode/enum",
          keyword: "enum",
          params: { allowedValues: schema49.properties.warningCode.enum },
          message: "must be equal to one of the allowed values"
        };
        if (vErrors === null) {
          vErrors = [err8];
        } else {
          vErrors.push(err8);
        }
        errors++;
      }
    }
  } else {
    const err9 = {
      instancePath,
      schemaPath: "#/type",
      keyword: "type",
      params: { type: "object" },
      message: "must be object"
    };
    if (vErrors === null) {
      vErrors = [err9];
    } else {
      vErrors.push(err9);
    }
    errors++;
  }
  validate25.errors = vErrors;
  return errors === 0;
}
validate25.evaluated = { props: true, dynamicProps: false, dynamicItems: false };

const schema55 = {
  oneOf: [{ $ref: "#/$defs/knownResourceDimension" }, { $ref: "#/$defs/unknownResourceDimension" }],
  title: "ResourceDimension"
};

function validate27(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}
) {
  let vErrors = null;
  let errors = 0;
  const evaluated0 = validate27.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = undefined;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = undefined;
  }
  const _errs0 = errors;
  let valid0 = false;
  let passing0 = null;
  const _errs1 = errors;
  if (
    !validate23(data, { instancePath, parentData, parentDataProperty, rootData, dynamicAnchors })
  ) {
    vErrors = vErrors === null ? validate23.errors : vErrors.concat(validate23.errors);
    errors = vErrors.length;
  }
  var _valid0 = _errs1 === errors;
  if (_valid0) {
    valid0 = true;
    passing0 = 0;
    var props0 = true;
  }
  const _errs2 = errors;
  if (
    !validate25(data, { instancePath, parentData, parentDataProperty, rootData, dynamicAnchors })
  ) {
    vErrors = vErrors === null ? validate25.errors : vErrors.concat(validate25.errors);
    errors = vErrors.length;
  }
  var _valid0 = _errs2 === errors;
  if (_valid0 && valid0) {
    valid0 = false;
    passing0 = [passing0, 1];
  } else {
    if (_valid0) {
      valid0 = true;
      passing0 = 1;
      if (props0 !== true) {
        props0 = true;
      }
    }
  }
  if (!valid0) {
    const err0 = {
      instancePath,
      schemaPath: "#/oneOf",
      keyword: "oneOf",
      params: { passingSchemas: passing0 },
      message: "must match exactly one schema in oneOf"
    };
    if (vErrors === null) {
      vErrors = [err0];
    } else {
      vErrors.push(err0);
    }
    errors++;
  } else {
    errors = _errs0;
    if (vErrors !== null) {
      if (_errs0) {
        vErrors.length = _errs0;
      } else {
        vErrors = null;
      }
    }
  }
  validate27.errors = vErrors;
  evaluated0.props = props0;
  return errors === 0;
}
validate27.evaluated = { dynamicProps: true, dynamicItems: false };

const schema58 = {
  additionalProperties: false,
  properties: {
    code: {
      enum: [
        "context_pressure",
        "rate_limited",
        "repeated_tool_errors",
        "compaction_handoff_needed",
        "queue_backlog",
        "review_backlog"
      ]
    },
    observedAt: { $ref: "#/$defs/timestamp" },
    severity: { enum: ["low", "medium", "high"] },
    state: { enum: ["active", "cleared"] }
  },
  required: ["code", "state", "severity", "observedAt"],
  type: "object"
};

function validate31(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}
) {
  let vErrors = null;
  let errors = 0;
  const evaluated0 = validate31.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = undefined;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = undefined;
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.code === undefined) {
      const err0 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "code" },
        message: "must have required property '" + "code" + "'"
      };
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    }
    if (data.state === undefined) {
      const err1 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "state" },
        message: "must have required property '" + "state" + "'"
      };
      if (vErrors === null) {
        vErrors = [err1];
      } else {
        vErrors.push(err1);
      }
      errors++;
    }
    if (data.severity === undefined) {
      const err2 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "severity" },
        message: "must have required property '" + "severity" + "'"
      };
      if (vErrors === null) {
        vErrors = [err2];
      } else {
        vErrors.push(err2);
      }
      errors++;
    }
    if (data.observedAt === undefined) {
      const err3 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "observedAt" },
        message: "must have required property '" + "observedAt" + "'"
      };
      if (vErrors === null) {
        vErrors = [err3];
      } else {
        vErrors.push(err3);
      }
      errors++;
    }
    for (const key0 in data) {
      if (!(key0 === "code" || key0 === "observedAt" || key0 === "severity" || key0 === "state")) {
        const err4 = {
          instancePath,
          schemaPath: "#/additionalProperties",
          keyword: "additionalProperties",
          params: { additionalProperty: key0 },
          message: "must NOT have additional properties"
        };
        if (vErrors === null) {
          vErrors = [err4];
        } else {
          vErrors.push(err4);
        }
        errors++;
      }
    }
    if (data.code !== undefined) {
      let data0 = data.code;
      if (!(
        data0 === "context_pressure" ||
        data0 === "rate_limited" ||
        data0 === "repeated_tool_errors" ||
        data0 === "compaction_handoff_needed" ||
        data0 === "queue_backlog" ||
        data0 === "review_backlog"
      )) {
        const err5 = {
          instancePath: instancePath + "/code",
          schemaPath: "#/properties/code/enum",
          keyword: "enum",
          params: { allowedValues: schema58.properties.code.enum },
          message: "must be equal to one of the allowed values"
        };
        if (vErrors === null) {
          vErrors = [err5];
        } else {
          vErrors.push(err5);
        }
        errors++;
      }
    }
    if (data.observedAt !== undefined) {
      let data1 = data.observedAt;
      if (typeof data1 === "string") {
        if (!pattern4.test(data1)) {
          const err6 = {
            instancePath: instancePath + "/observedAt",
            schemaPath: "#/$defs/timestamp/pattern",
            keyword: "pattern",
            params: {
              pattern:
                "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$"
            },
            message:
              'must match pattern "' +
              "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$" +
              '"'
          };
          if (vErrors === null) {
            vErrors = [err6];
          } else {
            vErrors.push(err6);
          }
          errors++;
        }
        if (!func8(data1, true)) {
          const err7 = {
            instancePath: instancePath + "/observedAt",
            schemaPath: "#/$defs/timestamp/validTimestamp",
            keyword: "validTimestamp",
            params: {},
            message: 'must pass "validTimestamp" keyword validation'
          };
          if (vErrors === null) {
            vErrors = [err7];
          } else {
            vErrors.push(err7);
          }
          errors++;
        }
      } else {
        const err8 = {
          instancePath: instancePath + "/observedAt",
          schemaPath: "#/$defs/timestamp/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err8];
        } else {
          vErrors.push(err8);
        }
        errors++;
      }
    }
    if (data.severity !== undefined) {
      let data2 = data.severity;
      if (!(data2 === "low" || data2 === "medium" || data2 === "high")) {
        const err9 = {
          instancePath: instancePath + "/severity",
          schemaPath: "#/properties/severity/enum",
          keyword: "enum",
          params: { allowedValues: schema58.properties.severity.enum },
          message: "must be equal to one of the allowed values"
        };
        if (vErrors === null) {
          vErrors = [err9];
        } else {
          vErrors.push(err9);
        }
        errors++;
      }
    }
    if (data.state !== undefined) {
      let data3 = data.state;
      if (!(data3 === "active" || data3 === "cleared")) {
        const err10 = {
          instancePath: instancePath + "/state",
          schemaPath: "#/properties/state/enum",
          keyword: "enum",
          params: { allowedValues: schema58.properties.state.enum },
          message: "must be equal to one of the allowed values"
        };
        if (vErrors === null) {
          vErrors = [err10];
        } else {
          vErrors.push(err10);
        }
        errors++;
      }
    }
  } else {
    const err11 = {
      instancePath,
      schemaPath: "#/type",
      keyword: "type",
      params: { type: "object" },
      message: "must be object"
    };
    if (vErrors === null) {
      vErrors = [err11];
    } else {
      vErrors.push(err11);
    }
    errors++;
  }
  validate31.errors = vErrors;
  return errors === 0;
}
validate31.evaluated = { props: true, dynamicProps: false, dynamicItems: false };

const func0 = function equal(a, b) {
  if (a === b) return true;
  if (a && b && typeof a === "object" && typeof b === "object") {
    if (a.constructor !== b.constructor) return false;
    if (Array.isArray(a)) {
      if (a.length !== b.length) return false;
      for (let i = a.length; i-- !== 0;) if (!equal(a[i], b[i])) return false;
      return true;
    }
    if (a.constructor === RegExp) return a.source === b.source && a.flags === b.flags;
    if (a.valueOf !== Object.prototype.valueOf) return a.valueOf() === b.valueOf();
    if (a.toString !== Object.prototype.toString) return a.toString() === b.toString();
    const keys = Object.keys(a);
    if (keys.length !== Object.keys(b).length) return false;
    for (let i = keys.length; i-- !== 0;)
      if (!Object.prototype.hasOwnProperty.call(b, keys[i])) return false;
    for (let i = keys.length; i-- !== 0;) {
      const key = keys[i];
      if (!equal(a[key], b[key])) return false;
    }
    return true;
  }
  return a !== a && b !== b;
};
const func13 = function uniqueItemProperties(value, propertyTuples) {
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
};
const pattern10 = new RegExp("^[a-z][a-z0-9_.-]{2,127}$", "u");

function validate22(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}
) {
  /*# sourceURL="https://schemas.santyr.dev/super-agent/capacity/v1" */ let vErrors = null;
  let errors = 0;
  const evaluated0 = validate22.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = undefined;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = undefined;
  }
  const _errs2 = errors;
  let valid1 = true;
  const _errs3 = errors;
  if (data && typeof data == "object" && !Array.isArray(data)) {
    let missing0;
    if (data.state === undefined && (missing0 = "state")) {
      const err0 = {};
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    } else {
      if (data.state !== undefined) {
        if ("known" !== data.state) {
          const err1 = {};
          if (vErrors === null) {
            vErrors = [err1];
          } else {
            vErrors.push(err1);
          }
          errors++;
        }
      }
    }
  }
  var _valid0 = _errs3 === errors;
  errors = _errs2;
  if (vErrors !== null) {
    if (_errs2) {
      vErrors.length = _errs2;
    } else {
      vErrors = null;
    }
  }
  let ifClause0;
  if (_valid0) {
    const _errs5 = errors;
    if (data && typeof data == "object" && !Array.isArray(data)) {
      if (data.dimensions !== undefined) {
        let data1 = data.dimensions;
        if (Array.isArray(data1)) {
          if (data1.length < 1) {
            const err2 = {
              instancePath: instancePath + "/dimensions",
              schemaPath: "#/allOf/0/then/properties/dimensions/minItems",
              keyword: "minItems",
              params: { limit: 1 },
              message: "must NOT have fewer than 1 items"
            };
            if (vErrors === null) {
              vErrors = [err2];
            } else {
              vErrors.push(err2);
            }
            errors++;
          }
          const len0 = data1.length;
          for (let i0 = 0; i0 < len0; i0++) {
            if (
              !validate23(data1[i0], {
                instancePath: instancePath + "/dimensions/" + i0,
                parentData: data1,
                parentDataProperty: i0,
                rootData,
                dynamicAnchors
              })
            ) {
              vErrors = vErrors === null ? validate23.errors : vErrors.concat(validate23.errors);
              errors = vErrors.length;
            }
          }
        } else {
          const err3 = {
            instancePath: instancePath + "/dimensions",
            schemaPath: "#/allOf/0/then/properties/dimensions/type",
            keyword: "type",
            params: { type: "array" },
            message: "must be array"
          };
          if (vErrors === null) {
            vErrors = [err3];
          } else {
            vErrors.push(err3);
          }
          errors++;
        }
      }
      if (data.warningCodes !== undefined) {
        let data3 = data.warningCodes;
        if (Array.isArray(data3)) {
          if (data3.length > 0) {
            const err4 = {
              instancePath: instancePath + "/warningCodes",
              schemaPath: "#/allOf/0/then/properties/warningCodes/maxItems",
              keyword: "maxItems",
              params: { limit: 0 },
              message: "must NOT have more than 0 items"
            };
            if (vErrors === null) {
              vErrors = [err4];
            } else {
              vErrors.push(err4);
            }
            errors++;
          }
        } else {
          const err5 = {
            instancePath: instancePath + "/warningCodes",
            schemaPath: "#/allOf/0/then/properties/warningCodes/type",
            keyword: "type",
            params: { type: "array" },
            message: "must be array"
          };
          if (vErrors === null) {
            vErrors = [err5];
          } else {
            vErrors.push(err5);
          }
          errors++;
        }
      }
    }
    var _valid0 = _errs5 === errors;
    valid1 = _valid0;
    if (valid1) {
      var props0 = {};
      props0.dimensions = true;
      props0.warningCodes = true;
      props0.state = true;
    }
    ifClause0 = "then";
  } else {
    const _errs11 = errors;
    if (data && typeof data == "object" && !Array.isArray(data)) {
      if (data.dimensions !== undefined) {
        let data4 = data.dimensions;
        if (Array.isArray(data4)) {
          const len1 = data4.length;
          for (let i1 = 0; i1 < len1; i1++) {
            if (
              !validate25(data4[i1], {
                instancePath: instancePath + "/dimensions/" + i1,
                parentData: data4,
                parentDataProperty: i1,
                rootData,
                dynamicAnchors
              })
            ) {
              vErrors = vErrors === null ? validate25.errors : vErrors.concat(validate25.errors);
              errors = vErrors.length;
            }
          }
        } else {
          const err6 = {
            instancePath: instancePath + "/dimensions",
            schemaPath: "#/allOf/0/else/properties/dimensions/type",
            keyword: "type",
            params: { type: "array" },
            message: "must be array"
          };
          if (vErrors === null) {
            vErrors = [err6];
          } else {
            vErrors.push(err6);
          }
          errors++;
        }
      }
      if (data.warningCodes !== undefined) {
        let data6 = data.warningCodes;
        if (Array.isArray(data6)) {
          if (data6.length < 1) {
            const err7 = {
              instancePath: instancePath + "/warningCodes",
              schemaPath: "#/allOf/0/else/properties/warningCodes/minItems",
              keyword: "minItems",
              params: { limit: 1 },
              message: "must NOT have fewer than 1 items"
            };
            if (vErrors === null) {
              vErrors = [err7];
            } else {
              vErrors.push(err7);
            }
            errors++;
          }
        } else {
          const err8 = {
            instancePath: instancePath + "/warningCodes",
            schemaPath: "#/allOf/0/else/properties/warningCodes/type",
            keyword: "type",
            params: { type: "array" },
            message: "must be array"
          };
          if (vErrors === null) {
            vErrors = [err8];
          } else {
            vErrors.push(err8);
          }
          errors++;
        }
      }
    }
    var _valid0 = _errs11 === errors;
    valid1 = _valid0;
    if (valid1) {
      if (props0 !== true) {
        props0 = props0 || {};
        props0.dimensions = true;
        props0.warningCodes = true;
      }
    }
    ifClause0 = "else";
  }
  if (!valid1) {
    const err9 = {
      instancePath,
      schemaPath: "#/allOf/0/if",
      keyword: "if",
      params: { failingKeyword: ifClause0 },
      message: 'must match "' + ifClause0 + '" schema'
    };
    if (vErrors === null) {
      vErrors = [err9];
    } else {
      vErrors.push(err9);
    }
    errors++;
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.snapshotId === undefined) {
      const err10 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "snapshotId" },
        message: "must have required property '" + "snapshotId" + "'"
      };
      if (vErrors === null) {
        vErrors = [err10];
      } else {
        vErrors.push(err10);
      }
      errors++;
    }
    if (data.actorId === undefined) {
      const err11 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "actorId" },
        message: "must have required property '" + "actorId" + "'"
      };
      if (vErrors === null) {
        vErrors = [err11];
      } else {
        vErrors.push(err11);
      }
      errors++;
    }
    if (data.adapterId === undefined) {
      const err12 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "adapterId" },
        message: "must have required property '" + "adapterId" + "'"
      };
      if (vErrors === null) {
        vErrors = [err12];
      } else {
        vErrors.push(err12);
      }
      errors++;
    }
    if (data.capabilityVersion === undefined) {
      const err13 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "capabilityVersion" },
        message: "must have required property '" + "capabilityVersion" + "'"
      };
      if (vErrors === null) {
        vErrors = [err13];
      } else {
        vErrors.push(err13);
      }
      errors++;
    }
    if (data.state === undefined) {
      const err14 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "state" },
        message: "must have required property '" + "state" + "'"
      };
      if (vErrors === null) {
        vErrors = [err14];
      } else {
        vErrors.push(err14);
      }
      errors++;
    }
    if (data.capacityPoolId === undefined) {
      const err15 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "capacityPoolId" },
        message: "must have required property '" + "capacityPoolId" + "'"
      };
      if (vErrors === null) {
        vErrors = [err15];
      } else {
        vErrors.push(err15);
      }
      errors++;
    }
    if (data.measurementSource === undefined) {
      const err16 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "measurementSource" },
        message: "must have required property '" + "measurementSource" + "'"
      };
      if (vErrors === null) {
        vErrors = [err16];
      } else {
        vErrors.push(err16);
      }
      errors++;
    }
    if (data.confidence === undefined) {
      const err17 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "confidence" },
        message: "must have required property '" + "confidence" + "'"
      };
      if (vErrors === null) {
        vErrors = [err17];
      } else {
        vErrors.push(err17);
      }
      errors++;
    }
    if (data.operationalSignals === undefined) {
      const err18 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "operationalSignals" },
        message: "must have required property '" + "operationalSignals" + "'"
      };
      if (vErrors === null) {
        vErrors = [err18];
      } else {
        vErrors.push(err18);
      }
      errors++;
    }
    if (data.dimensions === undefined) {
      const err19 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "dimensions" },
        message: "must have required property '" + "dimensions" + "'"
      };
      if (vErrors === null) {
        vErrors = [err19];
      } else {
        vErrors.push(err19);
      }
      errors++;
    }
    if (data.observedAt === undefined) {
      const err20 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "observedAt" },
        message: "must have required property '" + "observedAt" + "'"
      };
      if (vErrors === null) {
        vErrors = [err20];
      } else {
        vErrors.push(err20);
      }
      errors++;
    }
    if (data.sourceTimestamp === undefined) {
      const err21 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "sourceTimestamp" },
        message: "must have required property '" + "sourceTimestamp" + "'"
      };
      if (vErrors === null) {
        vErrors = [err21];
      } else {
        vErrors.push(err21);
      }
      errors++;
    }
    if (data.expiresAt === undefined) {
      const err22 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "expiresAt" },
        message: "must have required property '" + "expiresAt" + "'"
      };
      if (vErrors === null) {
        vErrors = [err22];
      } else {
        vErrors.push(err22);
      }
      errors++;
    }
    if (data.queryTimeoutMilliseconds === undefined) {
      const err23 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "queryTimeoutMilliseconds" },
        message: "must have required property '" + "queryTimeoutMilliseconds" + "'"
      };
      if (vErrors === null) {
        vErrors = [err23];
      } else {
        vErrors.push(err23);
      }
      errors++;
    }
    if (data.parserVersion === undefined) {
      const err24 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "parserVersion" },
        message: "must have required property '" + "parserVersion" + "'"
      };
      if (vErrors === null) {
        vErrors = [err24];
      } else {
        vErrors.push(err24);
      }
      errors++;
    }
    if (data.warningCodes === undefined) {
      const err25 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "warningCodes" },
        message: "must have required property '" + "warningCodes" + "'"
      };
      if (vErrors === null) {
        vErrors = [err25];
      } else {
        vErrors.push(err25);
      }
      errors++;
    }
    for (const key0 in data) {
      if (!func7.call(schema33.properties, key0)) {
        const err26 = {
          instancePath,
          schemaPath: "#/additionalProperties",
          keyword: "additionalProperties",
          params: { additionalProperty: key0 },
          message: "must NOT have additional properties"
        };
        if (vErrors === null) {
          vErrors = [err26];
        } else {
          vErrors.push(err26);
        }
        errors++;
      }
    }
    if (data.actorId !== undefined) {
      let data7 = data.actorId;
      if (typeof data7 === "string") {
        if (!pattern5.test(data7)) {
          const err27 = {
            instancePath: instancePath + "/actorId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err27];
          } else {
            vErrors.push(err27);
          }
          errors++;
        }
      } else {
        const err28 = {
          instancePath: instancePath + "/actorId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err28];
        } else {
          vErrors.push(err28);
        }
        errors++;
      }
    }
    if (data.adapterId !== undefined) {
      let data8 = data.adapterId;
      if (typeof data8 === "string") {
        if (!pattern5.test(data8)) {
          const err29 = {
            instancePath: instancePath + "/adapterId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err29];
          } else {
            vErrors.push(err29);
          }
          errors++;
        }
      } else {
        const err30 = {
          instancePath: instancePath + "/adapterId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err30];
        } else {
          vErrors.push(err30);
        }
        errors++;
      }
    }
    if (data.capabilityVersion !== undefined) {
      let data9 = data.capabilityVersion;
      if (typeof data9 === "string") {
        if (!pattern10.test(data9)) {
          const err31 = {
            instancePath: instancePath + "/capabilityVersion",
            schemaPath: "#/properties/capabilityVersion/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_.-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_.-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err31];
          } else {
            vErrors.push(err31);
          }
          errors++;
        }
      } else {
        const err32 = {
          instancePath: instancePath + "/capabilityVersion",
          schemaPath: "#/properties/capabilityVersion/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err32];
        } else {
          vErrors.push(err32);
        }
        errors++;
      }
    }
    if (data.capacityPoolId !== undefined) {
      let data10 = data.capacityPoolId;
      if (typeof data10 === "string") {
        if (!pattern5.test(data10)) {
          const err33 = {
            instancePath: instancePath + "/capacityPoolId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err33];
          } else {
            vErrors.push(err33);
          }
          errors++;
        }
      } else {
        const err34 = {
          instancePath: instancePath + "/capacityPoolId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err34];
        } else {
          vErrors.push(err34);
        }
        errors++;
      }
    }
    if (data.confidence !== undefined) {
      let data11 = data.confidence;
      if (typeof data11 == "number" && isFinite(data11)) {
        if (data11 > 1 || isNaN(data11)) {
          const err35 = {
            instancePath: instancePath + "/confidence",
            schemaPath: "#/properties/confidence/maximum",
            keyword: "maximum",
            params: { comparison: "<=", limit: 1 },
            message: "must be <= 1"
          };
          if (vErrors === null) {
            vErrors = [err35];
          } else {
            vErrors.push(err35);
          }
          errors++;
        }
        if (data11 < 0 || isNaN(data11)) {
          const err36 = {
            instancePath: instancePath + "/confidence",
            schemaPath: "#/properties/confidence/minimum",
            keyword: "minimum",
            params: { comparison: ">=", limit: 0 },
            message: "must be >= 0"
          };
          if (vErrors === null) {
            vErrors = [err36];
          } else {
            vErrors.push(err36);
          }
          errors++;
        }
      } else {
        const err37 = {
          instancePath: instancePath + "/confidence",
          schemaPath: "#/properties/confidence/type",
          keyword: "type",
          params: { type: "number" },
          message: "must be number"
        };
        if (vErrors === null) {
          vErrors = [err37];
        } else {
          vErrors.push(err37);
        }
        errors++;
      }
    }
    if (data.dimensions !== undefined) {
      let data12 = data.dimensions;
      if (Array.isArray(data12)) {
        const len2 = data12.length;
        for (let i2 = 0; i2 < len2; i2++) {
          if (
            !validate27(data12[i2], {
              instancePath: instancePath + "/dimensions/" + i2,
              parentData: data12,
              parentDataProperty: i2,
              rootData,
              dynamicAnchors
            })
          ) {
            vErrors = vErrors === null ? validate27.errors : vErrors.concat(validate27.errors);
            errors = vErrors.length;
          }
        }
        let i3 = data12.length;
        let j0;
        if (i3 > 1) {
          outer0: for (; i3--;) {
            for (j0 = i3; j0--;) {
              if (func0(data12[i3], data12[j0])) {
                const err38 = {
                  instancePath: instancePath + "/dimensions",
                  schemaPath: "#/properties/dimensions/uniqueItems",
                  keyword: "uniqueItems",
                  params: { i: i3, j: j0 },
                  message:
                    "must NOT have duplicate items (items ## " +
                    j0 +
                    " and " +
                    i3 +
                    " are identical)"
                };
                if (vErrors === null) {
                  vErrors = [err38];
                } else {
                  vErrors.push(err38);
                }
                errors++;
                break outer0;
              }
            }
          }
        }
        if (!func13(data12, [["resourceId"]])) {
          const err39 = {
            instancePath: instancePath + "/dimensions",
            schemaPath: "#/properties/dimensions/uniqueItemProperties",
            keyword: "uniqueItemProperties",
            params: {},
            message: 'must pass "uniqueItemProperties" keyword validation'
          };
          if (vErrors === null) {
            vErrors = [err39];
          } else {
            vErrors.push(err39);
          }
          errors++;
        }
      } else {
        const err40 = {
          instancePath: instancePath + "/dimensions",
          schemaPath: "#/properties/dimensions/type",
          keyword: "type",
          params: { type: "array" },
          message: "must be array"
        };
        if (vErrors === null) {
          vErrors = [err40];
        } else {
          vErrors.push(err40);
        }
        errors++;
      }
    }
    if (data.expiresAt !== undefined) {
      let data14 = data.expiresAt;
      if (typeof data14 === "string") {
        if (!pattern4.test(data14)) {
          const err41 = {
            instancePath: instancePath + "/expiresAt",
            schemaPath: "#/$defs/timestamp/pattern",
            keyword: "pattern",
            params: {
              pattern:
                "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$"
            },
            message:
              'must match pattern "' +
              "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$" +
              '"'
          };
          if (vErrors === null) {
            vErrors = [err41];
          } else {
            vErrors.push(err41);
          }
          errors++;
        }
        if (!func8(data14, true)) {
          const err42 = {
            instancePath: instancePath + "/expiresAt",
            schemaPath: "#/$defs/timestamp/validTimestamp",
            keyword: "validTimestamp",
            params: {},
            message: 'must pass "validTimestamp" keyword validation'
          };
          if (vErrors === null) {
            vErrors = [err42];
          } else {
            vErrors.push(err42);
          }
          errors++;
        }
      } else {
        const err43 = {
          instancePath: instancePath + "/expiresAt",
          schemaPath: "#/$defs/timestamp/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err43];
        } else {
          vErrors.push(err43);
        }
        errors++;
      }
    }
    if (data.measurementSource !== undefined) {
      let data15 = data.measurementSource;
      if (!(
        data15 === "provider_observed" ||
        data15 === "runtime_observed" ||
        data15 === "self_reported"
      )) {
        const err44 = {
          instancePath: instancePath + "/measurementSource",
          schemaPath: "#/properties/measurementSource/enum",
          keyword: "enum",
          params: { allowedValues: schema33.properties.measurementSource.enum },
          message: "must be equal to one of the allowed values"
        };
        if (vErrors === null) {
          vErrors = [err44];
        } else {
          vErrors.push(err44);
        }
        errors++;
      }
    }
    if (data.observedAt !== undefined) {
      let data16 = data.observedAt;
      if (typeof data16 === "string") {
        if (!pattern4.test(data16)) {
          const err45 = {
            instancePath: instancePath + "/observedAt",
            schemaPath: "#/$defs/timestamp/pattern",
            keyword: "pattern",
            params: {
              pattern:
                "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$"
            },
            message:
              'must match pattern "' +
              "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$" +
              '"'
          };
          if (vErrors === null) {
            vErrors = [err45];
          } else {
            vErrors.push(err45);
          }
          errors++;
        }
        if (!func8(data16, true)) {
          const err46 = {
            instancePath: instancePath + "/observedAt",
            schemaPath: "#/$defs/timestamp/validTimestamp",
            keyword: "validTimestamp",
            params: {},
            message: 'must pass "validTimestamp" keyword validation'
          };
          if (vErrors === null) {
            vErrors = [err46];
          } else {
            vErrors.push(err46);
          }
          errors++;
        }
      } else {
        const err47 = {
          instancePath: instancePath + "/observedAt",
          schemaPath: "#/$defs/timestamp/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err47];
        } else {
          vErrors.push(err47);
        }
        errors++;
      }
    }
    if (data.operationalSignals !== undefined) {
      let data17 = data.operationalSignals;
      if (Array.isArray(data17)) {
        if (data17.length > 16) {
          const err48 = {
            instancePath: instancePath + "/operationalSignals",
            schemaPath: "#/properties/operationalSignals/maxItems",
            keyword: "maxItems",
            params: { limit: 16 },
            message: "must NOT have more than 16 items"
          };
          if (vErrors === null) {
            vErrors = [err48];
          } else {
            vErrors.push(err48);
          }
          errors++;
        }
        const len3 = data17.length;
        for (let i4 = 0; i4 < len3; i4++) {
          if (
            !validate31(data17[i4], {
              instancePath: instancePath + "/operationalSignals/" + i4,
              parentData: data17,
              parentDataProperty: i4,
              rootData,
              dynamicAnchors
            })
          ) {
            vErrors = vErrors === null ? validate31.errors : vErrors.concat(validate31.errors);
            errors = vErrors.length;
          }
        }
        if (!func13(data17, [["code"]])) {
          const err49 = {
            instancePath: instancePath + "/operationalSignals",
            schemaPath: "#/properties/operationalSignals/uniqueItemProperties",
            keyword: "uniqueItemProperties",
            params: {},
            message: 'must pass "uniqueItemProperties" keyword validation'
          };
          if (vErrors === null) {
            vErrors = [err49];
          } else {
            vErrors.push(err49);
          }
          errors++;
        }
      } else {
        const err50 = {
          instancePath: instancePath + "/operationalSignals",
          schemaPath: "#/properties/operationalSignals/type",
          keyword: "type",
          params: { type: "array" },
          message: "must be array"
        };
        if (vErrors === null) {
          vErrors = [err50];
        } else {
          vErrors.push(err50);
        }
        errors++;
      }
    }
    if (data.parserVersion !== undefined) {
      let data19 = data.parserVersion;
      if (typeof data19 === "string") {
        if (!pattern10.test(data19)) {
          const err51 = {
            instancePath: instancePath + "/parserVersion",
            schemaPath: "#/properties/parserVersion/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_.-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_.-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err51];
          } else {
            vErrors.push(err51);
          }
          errors++;
        }
      } else {
        const err52 = {
          instancePath: instancePath + "/parserVersion",
          schemaPath: "#/properties/parserVersion/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err52];
        } else {
          vErrors.push(err52);
        }
        errors++;
      }
    }
    if (data.queryTimeoutMilliseconds !== undefined) {
      let data20 = data.queryTimeoutMilliseconds;
      if (!(typeof data20 == "number" && !(data20 % 1) && !isNaN(data20) && isFinite(data20))) {
        const err53 = {
          instancePath: instancePath + "/queryTimeoutMilliseconds",
          schemaPath: "#/properties/queryTimeoutMilliseconds/type",
          keyword: "type",
          params: { type: "integer" },
          message: "must be integer"
        };
        if (vErrors === null) {
          vErrors = [err53];
        } else {
          vErrors.push(err53);
        }
        errors++;
      }
      if (typeof data20 == "number" && isFinite(data20)) {
        if (data20 < 1 || isNaN(data20)) {
          const err54 = {
            instancePath: instancePath + "/queryTimeoutMilliseconds",
            schemaPath: "#/properties/queryTimeoutMilliseconds/minimum",
            keyword: "minimum",
            params: { comparison: ">=", limit: 1 },
            message: "must be >= 1"
          };
          if (vErrors === null) {
            vErrors = [err54];
          } else {
            vErrors.push(err54);
          }
          errors++;
        }
      }
    }
    if (data.snapshotId !== undefined) {
      let data21 = data.snapshotId;
      if (typeof data21 === "string") {
        if (!pattern5.test(data21)) {
          const err55 = {
            instancePath: instancePath + "/snapshotId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err55];
          } else {
            vErrors.push(err55);
          }
          errors++;
        }
      } else {
        const err56 = {
          instancePath: instancePath + "/snapshotId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err56];
        } else {
          vErrors.push(err56);
        }
        errors++;
      }
    }
    if (data.sourceTimestamp !== undefined) {
      let data22 = data.sourceTimestamp;
      if (typeof data22 === "string") {
        if (!pattern4.test(data22)) {
          const err57 = {
            instancePath: instancePath + "/sourceTimestamp",
            schemaPath: "#/$defs/timestamp/pattern",
            keyword: "pattern",
            params: {
              pattern:
                "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$"
            },
            message:
              'must match pattern "' +
              "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$" +
              '"'
          };
          if (vErrors === null) {
            vErrors = [err57];
          } else {
            vErrors.push(err57);
          }
          errors++;
        }
        if (!func8(data22, true)) {
          const err58 = {
            instancePath: instancePath + "/sourceTimestamp",
            schemaPath: "#/$defs/timestamp/validTimestamp",
            keyword: "validTimestamp",
            params: {},
            message: 'must pass "validTimestamp" keyword validation'
          };
          if (vErrors === null) {
            vErrors = [err58];
          } else {
            vErrors.push(err58);
          }
          errors++;
        }
      } else {
        const err59 = {
          instancePath: instancePath + "/sourceTimestamp",
          schemaPath: "#/$defs/timestamp/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err59];
        } else {
          vErrors.push(err59);
        }
        errors++;
      }
    }
    if (data.state !== undefined) {
      let data23 = data.state;
      if (!(data23 === "known" || data23 === "unknown")) {
        const err60 = {
          instancePath: instancePath + "/state",
          schemaPath: "#/properties/state/enum",
          keyword: "enum",
          params: { allowedValues: schema33.properties.state.enum },
          message: "must be equal to one of the allowed values"
        };
        if (vErrors === null) {
          vErrors = [err60];
        } else {
          vErrors.push(err60);
        }
        errors++;
      }
    }
    if (data.warningCodes !== undefined) {
      let data24 = data.warningCodes;
      if (Array.isArray(data24)) {
        const len4 = data24.length;
        for (let i5 = 0; i5 < len4; i5++) {
          let data25 = data24[i5];
          if (!(
            data25 === "ambiguous" ||
            data25 === "format_drift" ||
            data25 === "parser_error" ||
            data25 === "query_timeout" ||
            data25 === "sensitive_output" ||
            data25 === "stale_source" ||
            data25 === "truncated_output" ||
            data25 === "unsupported"
          )) {
            const err61 = {
              instancePath: instancePath + "/warningCodes/" + i5,
              schemaPath: "#/properties/warningCodes/items/enum",
              keyword: "enum",
              params: { allowedValues: schema33.properties.warningCodes.items.enum },
              message: "must be equal to one of the allowed values"
            };
            if (vErrors === null) {
              vErrors = [err61];
            } else {
              vErrors.push(err61);
            }
            errors++;
          }
        }
        let i6 = data24.length;
        let j1;
        if (i6 > 1) {
          outer1: for (; i6--;) {
            for (j1 = i6; j1--;) {
              if (func0(data24[i6], data24[j1])) {
                const err62 = {
                  instancePath: instancePath + "/warningCodes",
                  schemaPath: "#/properties/warningCodes/uniqueItems",
                  keyword: "uniqueItems",
                  params: { i: i6, j: j1 },
                  message:
                    "must NOT have duplicate items (items ## " +
                    j1 +
                    " and " +
                    i6 +
                    " are identical)"
                };
                if (vErrors === null) {
                  vErrors = [err62];
                } else {
                  vErrors.push(err62);
                }
                errors++;
                break outer1;
              }
            }
          }
        }
      } else {
        const err63 = {
          instancePath: instancePath + "/warningCodes",
          schemaPath: "#/properties/warningCodes/type",
          keyword: "type",
          params: { type: "array" },
          message: "must be array"
        };
        if (vErrors === null) {
          vErrors = [err63];
        } else {
          vErrors.push(err63);
        }
        errors++;
      }
    }
    if (
      !func10(data, [
        {
          allowEqual: true,
          comparator: "timestamp",
          lowerProperty: "sourceTimestamp",
          upperProperty: "observedAt"
        },
        {
          allowEqual: false,
          comparator: "timestamp",
          lowerProperty: "observedAt",
          upperProperty: "expiresAt"
        }
      ])
    ) {
      const err64 = {
        instancePath,
        schemaPath: "#/orderedProperties",
        keyword: "orderedProperties",
        params: {},
        message: 'must pass "orderedProperties" keyword validation'
      };
      if (vErrors === null) {
        vErrors = [err64];
      } else {
        vErrors.push(err64);
      }
      errors++;
    }
  } else {
    const err65 = {
      instancePath,
      schemaPath: "#/type",
      keyword: "type",
      params: { type: "object" },
      message: "must be object"
    };
    if (vErrors === null) {
      vErrors = [err65];
    } else {
      vErrors.push(err65);
    }
    errors++;
  }
  validate22.errors = vErrors;
  return errors === 0;
}
validate22.evaluated = { props: true, dynamicProps: false, dynamicItems: false };

export const validateEvidence = validate33;
const schema62 = {
  $defs: {
    digest: { pattern: "^sha256:[0-9a-f]{64}$", type: "string" },
    stableId: { pattern: "^[a-z][a-z0-9_-]{2,127}$", type: "string" },
    timestamp: {
      pattern:
        "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$",
      type: "string",
      validTimestamp: true
    }
  },
  $id: "https://schemas.santyr.dev/super-agent/evidence/v1",
  $schema: "https://schemas.santyr.dev/super-agent/meta/2020-12",
  additionalProperties: false,
  properties: {
    actorId: { $ref: "#/$defs/stableId" },
    artifactDigest: { $ref: "#/$defs/digest" },
    artifactGeneration: { minimum: 1, type: "integer" },
    attemptId: { $ref: "#/$defs/stableId" },
    contractVersion: { minimum: 1, type: "integer" },
    criterionId: { $ref: "#/$defs/stableId" },
    criterionRevision: { minimum: 1, type: "integer" },
    notes: { maxLength: 4096, minLength: 1, type: "string" },
    observedAt: { $ref: "#/$defs/timestamp" },
    result: { enum: ["pass", "fail", "inconclusive"] },
    taskId: { $ref: "#/$defs/stableId" }
  },
  required: [
    "taskId",
    "criterionId",
    "actorId",
    "contractVersion",
    "attemptId",
    "artifactGeneration",
    "criterionRevision",
    "observedAt",
    "result",
    "notes"
  ],
  title: "EvidenceRecord",
  type: "object"
};
const schema63 = { pattern: "^[a-z][a-z0-9_-]{2,127}$", type: "string" };
const schema64 = { pattern: "^sha256:[0-9a-f]{64}$", type: "string" };
const schema67 = {
  pattern:
    "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$",
  type: "string",
  validTimestamp: true
};
const func1 = (value) => Array.from(value).length;
const pattern19 = new RegExp("^sha256:[0-9a-f]{64}$", "u");

function validate33(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}
) {
  /*# sourceURL="https://schemas.santyr.dev/super-agent/evidence/v1" */ let vErrors = null;
  let errors = 0;
  const evaluated0 = validate33.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = undefined;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = undefined;
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.taskId === undefined) {
      const err0 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "taskId" },
        message: "must have required property '" + "taskId" + "'"
      };
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    }
    if (data.criterionId === undefined) {
      const err1 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "criterionId" },
        message: "must have required property '" + "criterionId" + "'"
      };
      if (vErrors === null) {
        vErrors = [err1];
      } else {
        vErrors.push(err1);
      }
      errors++;
    }
    if (data.actorId === undefined) {
      const err2 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "actorId" },
        message: "must have required property '" + "actorId" + "'"
      };
      if (vErrors === null) {
        vErrors = [err2];
      } else {
        vErrors.push(err2);
      }
      errors++;
    }
    if (data.contractVersion === undefined) {
      const err3 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "contractVersion" },
        message: "must have required property '" + "contractVersion" + "'"
      };
      if (vErrors === null) {
        vErrors = [err3];
      } else {
        vErrors.push(err3);
      }
      errors++;
    }
    if (data.attemptId === undefined) {
      const err4 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "attemptId" },
        message: "must have required property '" + "attemptId" + "'"
      };
      if (vErrors === null) {
        vErrors = [err4];
      } else {
        vErrors.push(err4);
      }
      errors++;
    }
    if (data.artifactGeneration === undefined) {
      const err5 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "artifactGeneration" },
        message: "must have required property '" + "artifactGeneration" + "'"
      };
      if (vErrors === null) {
        vErrors = [err5];
      } else {
        vErrors.push(err5);
      }
      errors++;
    }
    if (data.criterionRevision === undefined) {
      const err6 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "criterionRevision" },
        message: "must have required property '" + "criterionRevision" + "'"
      };
      if (vErrors === null) {
        vErrors = [err6];
      } else {
        vErrors.push(err6);
      }
      errors++;
    }
    if (data.observedAt === undefined) {
      const err7 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "observedAt" },
        message: "must have required property '" + "observedAt" + "'"
      };
      if (vErrors === null) {
        vErrors = [err7];
      } else {
        vErrors.push(err7);
      }
      errors++;
    }
    if (data.result === undefined) {
      const err8 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "result" },
        message: "must have required property '" + "result" + "'"
      };
      if (vErrors === null) {
        vErrors = [err8];
      } else {
        vErrors.push(err8);
      }
      errors++;
    }
    if (data.notes === undefined) {
      const err9 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "notes" },
        message: "must have required property '" + "notes" + "'"
      };
      if (vErrors === null) {
        vErrors = [err9];
      } else {
        vErrors.push(err9);
      }
      errors++;
    }
    for (const key0 in data) {
      if (!func7.call(schema62.properties, key0)) {
        const err10 = {
          instancePath,
          schemaPath: "#/additionalProperties",
          keyword: "additionalProperties",
          params: { additionalProperty: key0 },
          message: "must NOT have additional properties"
        };
        if (vErrors === null) {
          vErrors = [err10];
        } else {
          vErrors.push(err10);
        }
        errors++;
      }
    }
    if (data.actorId !== undefined) {
      let data0 = data.actorId;
      if (typeof data0 === "string") {
        if (!pattern5.test(data0)) {
          const err11 = {
            instancePath: instancePath + "/actorId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err11];
          } else {
            vErrors.push(err11);
          }
          errors++;
        }
      } else {
        const err12 = {
          instancePath: instancePath + "/actorId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err12];
        } else {
          vErrors.push(err12);
        }
        errors++;
      }
    }
    if (data.artifactDigest !== undefined) {
      let data1 = data.artifactDigest;
      if (typeof data1 === "string") {
        if (!pattern19.test(data1)) {
          const err13 = {
            instancePath: instancePath + "/artifactDigest",
            schemaPath: "#/$defs/digest/pattern",
            keyword: "pattern",
            params: { pattern: "^sha256:[0-9a-f]{64}$" },
            message: 'must match pattern "' + "^sha256:[0-9a-f]{64}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err13];
          } else {
            vErrors.push(err13);
          }
          errors++;
        }
      } else {
        const err14 = {
          instancePath: instancePath + "/artifactDigest",
          schemaPath: "#/$defs/digest/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err14];
        } else {
          vErrors.push(err14);
        }
        errors++;
      }
    }
    if (data.artifactGeneration !== undefined) {
      let data2 = data.artifactGeneration;
      if (!(typeof data2 == "number" && !(data2 % 1) && !isNaN(data2) && isFinite(data2))) {
        const err15 = {
          instancePath: instancePath + "/artifactGeneration",
          schemaPath: "#/properties/artifactGeneration/type",
          keyword: "type",
          params: { type: "integer" },
          message: "must be integer"
        };
        if (vErrors === null) {
          vErrors = [err15];
        } else {
          vErrors.push(err15);
        }
        errors++;
      }
      if (typeof data2 == "number" && isFinite(data2)) {
        if (data2 < 1 || isNaN(data2)) {
          const err16 = {
            instancePath: instancePath + "/artifactGeneration",
            schemaPath: "#/properties/artifactGeneration/minimum",
            keyword: "minimum",
            params: { comparison: ">=", limit: 1 },
            message: "must be >= 1"
          };
          if (vErrors === null) {
            vErrors = [err16];
          } else {
            vErrors.push(err16);
          }
          errors++;
        }
      }
    }
    if (data.attemptId !== undefined) {
      let data3 = data.attemptId;
      if (typeof data3 === "string") {
        if (!pattern5.test(data3)) {
          const err17 = {
            instancePath: instancePath + "/attemptId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err17];
          } else {
            vErrors.push(err17);
          }
          errors++;
        }
      } else {
        const err18 = {
          instancePath: instancePath + "/attemptId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err18];
        } else {
          vErrors.push(err18);
        }
        errors++;
      }
    }
    if (data.contractVersion !== undefined) {
      let data4 = data.contractVersion;
      if (!(typeof data4 == "number" && !(data4 % 1) && !isNaN(data4) && isFinite(data4))) {
        const err19 = {
          instancePath: instancePath + "/contractVersion",
          schemaPath: "#/properties/contractVersion/type",
          keyword: "type",
          params: { type: "integer" },
          message: "must be integer"
        };
        if (vErrors === null) {
          vErrors = [err19];
        } else {
          vErrors.push(err19);
        }
        errors++;
      }
      if (typeof data4 == "number" && isFinite(data4)) {
        if (data4 < 1 || isNaN(data4)) {
          const err20 = {
            instancePath: instancePath + "/contractVersion",
            schemaPath: "#/properties/contractVersion/minimum",
            keyword: "minimum",
            params: { comparison: ">=", limit: 1 },
            message: "must be >= 1"
          };
          if (vErrors === null) {
            vErrors = [err20];
          } else {
            vErrors.push(err20);
          }
          errors++;
        }
      }
    }
    if (data.criterionId !== undefined) {
      let data5 = data.criterionId;
      if (typeof data5 === "string") {
        if (!pattern5.test(data5)) {
          const err21 = {
            instancePath: instancePath + "/criterionId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err21];
          } else {
            vErrors.push(err21);
          }
          errors++;
        }
      } else {
        const err22 = {
          instancePath: instancePath + "/criterionId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err22];
        } else {
          vErrors.push(err22);
        }
        errors++;
      }
    }
    if (data.criterionRevision !== undefined) {
      let data6 = data.criterionRevision;
      if (!(typeof data6 == "number" && !(data6 % 1) && !isNaN(data6) && isFinite(data6))) {
        const err23 = {
          instancePath: instancePath + "/criterionRevision",
          schemaPath: "#/properties/criterionRevision/type",
          keyword: "type",
          params: { type: "integer" },
          message: "must be integer"
        };
        if (vErrors === null) {
          vErrors = [err23];
        } else {
          vErrors.push(err23);
        }
        errors++;
      }
      if (typeof data6 == "number" && isFinite(data6)) {
        if (data6 < 1 || isNaN(data6)) {
          const err24 = {
            instancePath: instancePath + "/criterionRevision",
            schemaPath: "#/properties/criterionRevision/minimum",
            keyword: "minimum",
            params: { comparison: ">=", limit: 1 },
            message: "must be >= 1"
          };
          if (vErrors === null) {
            vErrors = [err24];
          } else {
            vErrors.push(err24);
          }
          errors++;
        }
      }
    }
    if (data.notes !== undefined) {
      let data7 = data.notes;
      if (typeof data7 === "string") {
        if (func1(data7) > 4096) {
          const err25 = {
            instancePath: instancePath + "/notes",
            schemaPath: "#/properties/notes/maxLength",
            keyword: "maxLength",
            params: { limit: 4096 },
            message: "must NOT have more than 4096 characters"
          };
          if (vErrors === null) {
            vErrors = [err25];
          } else {
            vErrors.push(err25);
          }
          errors++;
        }
        if (func1(data7) < 1) {
          const err26 = {
            instancePath: instancePath + "/notes",
            schemaPath: "#/properties/notes/minLength",
            keyword: "minLength",
            params: { limit: 1 },
            message: "must NOT have fewer than 1 characters"
          };
          if (vErrors === null) {
            vErrors = [err26];
          } else {
            vErrors.push(err26);
          }
          errors++;
        }
      } else {
        const err27 = {
          instancePath: instancePath + "/notes",
          schemaPath: "#/properties/notes/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err27];
        } else {
          vErrors.push(err27);
        }
        errors++;
      }
    }
    if (data.observedAt !== undefined) {
      let data8 = data.observedAt;
      if (typeof data8 === "string") {
        if (!pattern4.test(data8)) {
          const err28 = {
            instancePath: instancePath + "/observedAt",
            schemaPath: "#/$defs/timestamp/pattern",
            keyword: "pattern",
            params: {
              pattern:
                "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$"
            },
            message:
              'must match pattern "' +
              "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$" +
              '"'
          };
          if (vErrors === null) {
            vErrors = [err28];
          } else {
            vErrors.push(err28);
          }
          errors++;
        }
        if (!func8(data8, true)) {
          const err29 = {
            instancePath: instancePath + "/observedAt",
            schemaPath: "#/$defs/timestamp/validTimestamp",
            keyword: "validTimestamp",
            params: {},
            message: 'must pass "validTimestamp" keyword validation'
          };
          if (vErrors === null) {
            vErrors = [err29];
          } else {
            vErrors.push(err29);
          }
          errors++;
        }
      } else {
        const err30 = {
          instancePath: instancePath + "/observedAt",
          schemaPath: "#/$defs/timestamp/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err30];
        } else {
          vErrors.push(err30);
        }
        errors++;
      }
    }
    if (data.result !== undefined) {
      let data9 = data.result;
      if (!(data9 === "pass" || data9 === "fail" || data9 === "inconclusive")) {
        const err31 = {
          instancePath: instancePath + "/result",
          schemaPath: "#/properties/result/enum",
          keyword: "enum",
          params: { allowedValues: schema62.properties.result.enum },
          message: "must be equal to one of the allowed values"
        };
        if (vErrors === null) {
          vErrors = [err31];
        } else {
          vErrors.push(err31);
        }
        errors++;
      }
    }
    if (data.taskId !== undefined) {
      let data10 = data.taskId;
      if (typeof data10 === "string") {
        if (!pattern5.test(data10)) {
          const err32 = {
            instancePath: instancePath + "/taskId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err32];
          } else {
            vErrors.push(err32);
          }
          errors++;
        }
      } else {
        const err33 = {
          instancePath: instancePath + "/taskId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err33];
        } else {
          vErrors.push(err33);
        }
        errors++;
      }
    }
  } else {
    const err34 = {
      instancePath,
      schemaPath: "#/type",
      keyword: "type",
      params: { type: "object" },
      message: "must be object"
    };
    if (vErrors === null) {
      vErrors = [err34];
    } else {
      vErrors.push(err34);
    }
    errors++;
  }
  validate33.errors = vErrors;
  return errors === 0;
}
validate33.evaluated = { props: true, dynamicProps: false, dynamicItems: false };

export const validateManifest = validate34;
const schema69 = {
  $defs: {
    capabilityId: { pattern: "^[a-z][a-z0-9_-]*(\\.[a-z][a-z0-9_-]*)+$", type: "string" },
    digest: { pattern: "^sha256:[0-9a-f]{64}$", type: "string" },
    version: {
      pattern:
        "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-((0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(\\.(0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$",
      type: "string"
    }
  },
  $id: "https://schemas.santyr.dev/super-agent/protocol-manifest/v1",
  $schema: "https://schemas.santyr.dev/super-agent/meta/2020-12",
  additionalProperties: false,
  properties: {
    adapterApiVersion: { $ref: "#/$defs/version" },
    capabilities: { items: { $ref: "#/$defs/capabilityId" }, type: "array", uniqueItems: true },
    generatedPointersDigest: { $ref: "#/$defs/digest" },
    hexmemApiRange: {
      additionalProperties: false,
      orderedProperties: [
        {
          allowEqual: false,
          comparator: "semver",
          lowerProperty: "min",
          upperProperty: "maxExclusive"
        }
      ],
      properties: { maxExclusive: { $ref: "#/$defs/version" }, min: { $ref: "#/$defs/version" } },
      required: ["min", "maxExclusive"],
      type: "object"
    },
    manifestVersion: { const: 1 },
    protocolDigest: { $ref: "#/$defs/digest" },
    protocolVersion: { $ref: "#/$defs/version" },
    taskSchemaDigest: { $ref: "#/$defs/digest" },
    taskSchemaVersion: { $ref: "#/$defs/version" }
  },
  required: [
    "manifestVersion",
    "protocolVersion",
    "protocolDigest",
    "taskSchemaVersion",
    "taskSchemaDigest",
    "adapterApiVersion",
    "hexmemApiRange",
    "capabilities",
    "generatedPointersDigest"
  ],
  title: "ProtocolManifest",
  type: "object"
};
const schema70 = {
  pattern:
    "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-((0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(\\.(0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$",
  type: "string"
};
const schema71 = { pattern: "^[a-z][a-z0-9_-]*(\\.[a-z][a-z0-9_-]*)+$", type: "string" };
const schema72 = { pattern: "^sha256:[0-9a-f]{64}$", type: "string" };
const pattern24 = new RegExp(
  "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-((0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(\\.(0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$",
  "u"
);
const pattern25 = new RegExp("^[a-z][a-z0-9_-]*(\\.[a-z][a-z0-9_-]*)+$", "u");

function validate34(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}
) {
  /*# sourceURL="https://schemas.santyr.dev/super-agent/protocol-manifest/v1" */ let vErrors = null;
  let errors = 0;
  const evaluated0 = validate34.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = undefined;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = undefined;
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.manifestVersion === undefined) {
      const err0 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "manifestVersion" },
        message: "must have required property '" + "manifestVersion" + "'"
      };
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    }
    if (data.protocolVersion === undefined) {
      const err1 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "protocolVersion" },
        message: "must have required property '" + "protocolVersion" + "'"
      };
      if (vErrors === null) {
        vErrors = [err1];
      } else {
        vErrors.push(err1);
      }
      errors++;
    }
    if (data.protocolDigest === undefined) {
      const err2 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "protocolDigest" },
        message: "must have required property '" + "protocolDigest" + "'"
      };
      if (vErrors === null) {
        vErrors = [err2];
      } else {
        vErrors.push(err2);
      }
      errors++;
    }
    if (data.taskSchemaVersion === undefined) {
      const err3 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "taskSchemaVersion" },
        message: "must have required property '" + "taskSchemaVersion" + "'"
      };
      if (vErrors === null) {
        vErrors = [err3];
      } else {
        vErrors.push(err3);
      }
      errors++;
    }
    if (data.taskSchemaDigest === undefined) {
      const err4 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "taskSchemaDigest" },
        message: "must have required property '" + "taskSchemaDigest" + "'"
      };
      if (vErrors === null) {
        vErrors = [err4];
      } else {
        vErrors.push(err4);
      }
      errors++;
    }
    if (data.adapterApiVersion === undefined) {
      const err5 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "adapterApiVersion" },
        message: "must have required property '" + "adapterApiVersion" + "'"
      };
      if (vErrors === null) {
        vErrors = [err5];
      } else {
        vErrors.push(err5);
      }
      errors++;
    }
    if (data.hexmemApiRange === undefined) {
      const err6 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "hexmemApiRange" },
        message: "must have required property '" + "hexmemApiRange" + "'"
      };
      if (vErrors === null) {
        vErrors = [err6];
      } else {
        vErrors.push(err6);
      }
      errors++;
    }
    if (data.capabilities === undefined) {
      const err7 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "capabilities" },
        message: "must have required property '" + "capabilities" + "'"
      };
      if (vErrors === null) {
        vErrors = [err7];
      } else {
        vErrors.push(err7);
      }
      errors++;
    }
    if (data.generatedPointersDigest === undefined) {
      const err8 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "generatedPointersDigest" },
        message: "must have required property '" + "generatedPointersDigest" + "'"
      };
      if (vErrors === null) {
        vErrors = [err8];
      } else {
        vErrors.push(err8);
      }
      errors++;
    }
    for (const key0 in data) {
      if (!func7.call(schema69.properties, key0)) {
        const err9 = {
          instancePath,
          schemaPath: "#/additionalProperties",
          keyword: "additionalProperties",
          params: { additionalProperty: key0 },
          message: "must NOT have additional properties"
        };
        if (vErrors === null) {
          vErrors = [err9];
        } else {
          vErrors.push(err9);
        }
        errors++;
      }
    }
    if (data.adapterApiVersion !== undefined) {
      let data0 = data.adapterApiVersion;
      if (typeof data0 === "string") {
        if (!pattern24.test(data0)) {
          const err10 = {
            instancePath: instancePath + "/adapterApiVersion",
            schemaPath: "#/$defs/version/pattern",
            keyword: "pattern",
            params: {
              pattern:
                "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-((0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(\\.(0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
            },
            message:
              'must match pattern "' +
              "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-((0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(\\.(0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$" +
              '"'
          };
          if (vErrors === null) {
            vErrors = [err10];
          } else {
            vErrors.push(err10);
          }
          errors++;
        }
      } else {
        const err11 = {
          instancePath: instancePath + "/adapterApiVersion",
          schemaPath: "#/$defs/version/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err11];
        } else {
          vErrors.push(err11);
        }
        errors++;
      }
    }
    if (data.capabilities !== undefined) {
      let data1 = data.capabilities;
      if (Array.isArray(data1)) {
        const len0 = data1.length;
        for (let i0 = 0; i0 < len0; i0++) {
          let data2 = data1[i0];
          if (typeof data2 === "string") {
            if (!pattern25.test(data2)) {
              const err12 = {
                instancePath: instancePath + "/capabilities/" + i0,
                schemaPath: "#/$defs/capabilityId/pattern",
                keyword: "pattern",
                params: { pattern: "^[a-z][a-z0-9_-]*(\\.[a-z][a-z0-9_-]*)+$" },
                message: 'must match pattern "' + "^[a-z][a-z0-9_-]*(\\.[a-z][a-z0-9_-]*)+$" + '"'
              };
              if (vErrors === null) {
                vErrors = [err12];
              } else {
                vErrors.push(err12);
              }
              errors++;
            }
          } else {
            const err13 = {
              instancePath: instancePath + "/capabilities/" + i0,
              schemaPath: "#/$defs/capabilityId/type",
              keyword: "type",
              params: { type: "string" },
              message: "must be string"
            };
            if (vErrors === null) {
              vErrors = [err13];
            } else {
              vErrors.push(err13);
            }
            errors++;
          }
        }
        let i1 = data1.length;
        let j0;
        if (i1 > 1) {
          outer0: for (; i1--;) {
            for (j0 = i1; j0--;) {
              if (func0(data1[i1], data1[j0])) {
                const err14 = {
                  instancePath: instancePath + "/capabilities",
                  schemaPath: "#/properties/capabilities/uniqueItems",
                  keyword: "uniqueItems",
                  params: { i: i1, j: j0 },
                  message:
                    "must NOT have duplicate items (items ## " +
                    j0 +
                    " and " +
                    i1 +
                    " are identical)"
                };
                if (vErrors === null) {
                  vErrors = [err14];
                } else {
                  vErrors.push(err14);
                }
                errors++;
                break outer0;
              }
            }
          }
        }
      } else {
        const err15 = {
          instancePath: instancePath + "/capabilities",
          schemaPath: "#/properties/capabilities/type",
          keyword: "type",
          params: { type: "array" },
          message: "must be array"
        };
        if (vErrors === null) {
          vErrors = [err15];
        } else {
          vErrors.push(err15);
        }
        errors++;
      }
    }
    if (data.generatedPointersDigest !== undefined) {
      let data3 = data.generatedPointersDigest;
      if (typeof data3 === "string") {
        if (!pattern19.test(data3)) {
          const err16 = {
            instancePath: instancePath + "/generatedPointersDigest",
            schemaPath: "#/$defs/digest/pattern",
            keyword: "pattern",
            params: { pattern: "^sha256:[0-9a-f]{64}$" },
            message: 'must match pattern "' + "^sha256:[0-9a-f]{64}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err16];
          } else {
            vErrors.push(err16);
          }
          errors++;
        }
      } else {
        const err17 = {
          instancePath: instancePath + "/generatedPointersDigest",
          schemaPath: "#/$defs/digest/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err17];
        } else {
          vErrors.push(err17);
        }
        errors++;
      }
    }
    if (data.hexmemApiRange !== undefined) {
      let data4 = data.hexmemApiRange;
      if (data4 && typeof data4 == "object" && !Array.isArray(data4)) {
        if (data4.min === undefined) {
          const err18 = {
            instancePath: instancePath + "/hexmemApiRange",
            schemaPath: "#/properties/hexmemApiRange/required",
            keyword: "required",
            params: { missingProperty: "min" },
            message: "must have required property '" + "min" + "'"
          };
          if (vErrors === null) {
            vErrors = [err18];
          } else {
            vErrors.push(err18);
          }
          errors++;
        }
        if (data4.maxExclusive === undefined) {
          const err19 = {
            instancePath: instancePath + "/hexmemApiRange",
            schemaPath: "#/properties/hexmemApiRange/required",
            keyword: "required",
            params: { missingProperty: "maxExclusive" },
            message: "must have required property '" + "maxExclusive" + "'"
          };
          if (vErrors === null) {
            vErrors = [err19];
          } else {
            vErrors.push(err19);
          }
          errors++;
        }
        for (const key1 in data4) {
          if (!(key1 === "maxExclusive" || key1 === "min")) {
            const err20 = {
              instancePath: instancePath + "/hexmemApiRange",
              schemaPath: "#/properties/hexmemApiRange/additionalProperties",
              keyword: "additionalProperties",
              params: { additionalProperty: key1 },
              message: "must NOT have additional properties"
            };
            if (vErrors === null) {
              vErrors = [err20];
            } else {
              vErrors.push(err20);
            }
            errors++;
          }
        }
        if (data4.maxExclusive !== undefined) {
          let data5 = data4.maxExclusive;
          if (typeof data5 === "string") {
            if (!pattern24.test(data5)) {
              const err21 = {
                instancePath: instancePath + "/hexmemApiRange/maxExclusive",
                schemaPath: "#/$defs/version/pattern",
                keyword: "pattern",
                params: {
                  pattern:
                    "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-((0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(\\.(0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
                },
                message:
                  'must match pattern "' +
                  "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-((0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(\\.(0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$" +
                  '"'
              };
              if (vErrors === null) {
                vErrors = [err21];
              } else {
                vErrors.push(err21);
              }
              errors++;
            }
          } else {
            const err22 = {
              instancePath: instancePath + "/hexmemApiRange/maxExclusive",
              schemaPath: "#/$defs/version/type",
              keyword: "type",
              params: { type: "string" },
              message: "must be string"
            };
            if (vErrors === null) {
              vErrors = [err22];
            } else {
              vErrors.push(err22);
            }
            errors++;
          }
        }
        if (data4.min !== undefined) {
          let data6 = data4.min;
          if (typeof data6 === "string") {
            if (!pattern24.test(data6)) {
              const err23 = {
                instancePath: instancePath + "/hexmemApiRange/min",
                schemaPath: "#/$defs/version/pattern",
                keyword: "pattern",
                params: {
                  pattern:
                    "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-((0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(\\.(0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
                },
                message:
                  'must match pattern "' +
                  "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-((0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(\\.(0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$" +
                  '"'
              };
              if (vErrors === null) {
                vErrors = [err23];
              } else {
                vErrors.push(err23);
              }
              errors++;
            }
          } else {
            const err24 = {
              instancePath: instancePath + "/hexmemApiRange/min",
              schemaPath: "#/$defs/version/type",
              keyword: "type",
              params: { type: "string" },
              message: "must be string"
            };
            if (vErrors === null) {
              vErrors = [err24];
            } else {
              vErrors.push(err24);
            }
            errors++;
          }
        }
        if (
          !func10(data4, [
            {
              allowEqual: false,
              comparator: "semver",
              lowerProperty: "min",
              upperProperty: "maxExclusive"
            }
          ])
        ) {
          const err25 = {
            instancePath: instancePath + "/hexmemApiRange",
            schemaPath: "#/properties/hexmemApiRange/orderedProperties",
            keyword: "orderedProperties",
            params: {},
            message: 'must pass "orderedProperties" keyword validation'
          };
          if (vErrors === null) {
            vErrors = [err25];
          } else {
            vErrors.push(err25);
          }
          errors++;
        }
      } else {
        const err26 = {
          instancePath: instancePath + "/hexmemApiRange",
          schemaPath: "#/properties/hexmemApiRange/type",
          keyword: "type",
          params: { type: "object" },
          message: "must be object"
        };
        if (vErrors === null) {
          vErrors = [err26];
        } else {
          vErrors.push(err26);
        }
        errors++;
      }
    }
    if (data.manifestVersion !== undefined) {
      if (1 !== data.manifestVersion) {
        const err27 = {
          instancePath: instancePath + "/manifestVersion",
          schemaPath: "#/properties/manifestVersion/const",
          keyword: "const",
          params: { allowedValue: 1 },
          message: "must be equal to constant"
        };
        if (vErrors === null) {
          vErrors = [err27];
        } else {
          vErrors.push(err27);
        }
        errors++;
      }
    }
    if (data.protocolDigest !== undefined) {
      let data8 = data.protocolDigest;
      if (typeof data8 === "string") {
        if (!pattern19.test(data8)) {
          const err28 = {
            instancePath: instancePath + "/protocolDigest",
            schemaPath: "#/$defs/digest/pattern",
            keyword: "pattern",
            params: { pattern: "^sha256:[0-9a-f]{64}$" },
            message: 'must match pattern "' + "^sha256:[0-9a-f]{64}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err28];
          } else {
            vErrors.push(err28);
          }
          errors++;
        }
      } else {
        const err29 = {
          instancePath: instancePath + "/protocolDigest",
          schemaPath: "#/$defs/digest/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err29];
        } else {
          vErrors.push(err29);
        }
        errors++;
      }
    }
    if (data.protocolVersion !== undefined) {
      let data9 = data.protocolVersion;
      if (typeof data9 === "string") {
        if (!pattern24.test(data9)) {
          const err30 = {
            instancePath: instancePath + "/protocolVersion",
            schemaPath: "#/$defs/version/pattern",
            keyword: "pattern",
            params: {
              pattern:
                "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-((0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(\\.(0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
            },
            message:
              'must match pattern "' +
              "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-((0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(\\.(0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$" +
              '"'
          };
          if (vErrors === null) {
            vErrors = [err30];
          } else {
            vErrors.push(err30);
          }
          errors++;
        }
      } else {
        const err31 = {
          instancePath: instancePath + "/protocolVersion",
          schemaPath: "#/$defs/version/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err31];
        } else {
          vErrors.push(err31);
        }
        errors++;
      }
    }
    if (data.taskSchemaDigest !== undefined) {
      let data10 = data.taskSchemaDigest;
      if (typeof data10 === "string") {
        if (!pattern19.test(data10)) {
          const err32 = {
            instancePath: instancePath + "/taskSchemaDigest",
            schemaPath: "#/$defs/digest/pattern",
            keyword: "pattern",
            params: { pattern: "^sha256:[0-9a-f]{64}$" },
            message: 'must match pattern "' + "^sha256:[0-9a-f]{64}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err32];
          } else {
            vErrors.push(err32);
          }
          errors++;
        }
      } else {
        const err33 = {
          instancePath: instancePath + "/taskSchemaDigest",
          schemaPath: "#/$defs/digest/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err33];
        } else {
          vErrors.push(err33);
        }
        errors++;
      }
    }
    if (data.taskSchemaVersion !== undefined) {
      let data11 = data.taskSchemaVersion;
      if (typeof data11 === "string") {
        if (!pattern24.test(data11)) {
          const err34 = {
            instancePath: instancePath + "/taskSchemaVersion",
            schemaPath: "#/$defs/version/pattern",
            keyword: "pattern",
            params: {
              pattern:
                "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-((0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(\\.(0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
            },
            message:
              'must match pattern "' +
              "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-((0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(\\.(0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$" +
              '"'
          };
          if (vErrors === null) {
            vErrors = [err34];
          } else {
            vErrors.push(err34);
          }
          errors++;
        }
      } else {
        const err35 = {
          instancePath: instancePath + "/taskSchemaVersion",
          schemaPath: "#/$defs/version/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err35];
        } else {
          vErrors.push(err35);
        }
        errors++;
      }
    }
  } else {
    const err36 = {
      instancePath,
      schemaPath: "#/type",
      keyword: "type",
      params: { type: "object" },
      message: "must be object"
    };
    if (vErrors === null) {
      vErrors = [err36];
    } else {
      vErrors.push(err36);
    }
    errors++;
  }
  validate34.errors = vErrors;
  return errors === 0;
}
validate34.evaluated = { props: true, dynamicProps: false, dynamicItems: false };

export const validateTaskContract = validate35;
const schema79 = {
  $defs: {
    actionScope: { pattern: "^[a-z][a-z0-9_-]*(?::[a-z][a-z0-9_-]*)*$", type: "string" },
    criterion: {
      additionalProperties: false,
      properties: {
        description: { maxLength: 2048, minLength: 1, type: "string" },
        id: { $ref: "#/$defs/stableId" },
        required: { type: "boolean" },
        revision: { minimum: 1, type: "integer" },
        role: { $ref: "#/$defs/roleId" },
        type: { enum: ["automated", "manual", "review", "operator_gate"] }
      },
      required: ["id", "revision", "description", "role", "type", "required"],
      type: "object"
    },
    digest: { pattern: "^sha256:[0-9a-f]{64}$", type: "string" },
    roleId: { pattern: "^[a-z][a-z0-9_-]{1,63}$", type: "string" },
    stableId: { pattern: "^[a-z][a-z0-9_-]{2,127}$", type: "string" },
    taskStatus: {
      enum: [
        "pending",
        "offered",
        "accepted",
        "claimed",
        "in_progress",
        "ready_for_review",
        "changes_requested",
        "blocked",
        "handoff_pending",
        "approved",
        "completed",
        "failed",
        "cancelled",
        "superseded"
      ]
    },
    timestamp: {
      pattern:
        "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$",
      type: "string",
      validTimestamp: true
    }
  },
  $id: "https://schemas.santyr.dev/super-agent/task-contract/v1",
  $schema: "https://schemas.santyr.dev/super-agent/meta/2020-12",
  additionalProperties: false,
  allOf: [
    {
      if: { properties: { tier: { const: 1 } }, required: ["tier"] },
      then: {
        properties: {
          criteria: {
            contains: {
              properties: { role: { const: "verifier" } },
              required: ["role"],
              type: "object"
            },
            type: "array"
          },
          verifierId: { $ref: "#/$defs/stableId" }
        },
        required: ["verifierId"]
      }
    },
    {
      if: {
        properties: { operatorGateActorId: { $ref: "#/$defs/stableId" } },
        required: ["operatorGateActorId"]
      },
      then: {
        properties: {
          criteria: {
            contains: {
              properties: { role: { const: "operator" }, type: { const: "operator_gate" } },
              required: ["role", "type"],
              type: "object"
            },
            type: "array"
          }
        }
      }
    }
  ],
  distinctProperties: ["ownerId", "verifierId"],
  orderedProperties: [
    {
      allowEqual: true,
      comparator: "timestamp",
      lowerProperty: "createdAt",
      upperProperty: "updatedAt"
    }
  ],
  properties: {
    actionScopes: { items: { $ref: "#/$defs/actionScope" }, type: "array", uniqueItems: true },
    contractVersion: { minimum: 1, type: "integer" },
    createdAt: { $ref: "#/$defs/timestamp" },
    criteria: { items: { $ref: "#/$defs/criterion" }, minItems: 1, type: "array" },
    dependencies: { items: { $ref: "#/$defs/stableId" }, type: "array", uniqueItems: true },
    description: { maxLength: 8192, minLength: 1, type: "string" },
    id: { $ref: "#/$defs/stableId" },
    operatorGateActorId: { $ref: "#/$defs/stableId" },
    ownerId: { $ref: "#/$defs/stableId" },
    policyEpoch: { minimum: 1, type: "integer" },
    projectId: { $ref: "#/$defs/stableId" },
    protocolDigest: { $ref: "#/$defs/digest" },
    status: { $ref: "#/$defs/taskStatus" },
    tier: { enum: [1, 2, 3], type: "integer" },
    title: { maxLength: 256, minLength: 1, type: "string" },
    updatedAt: { $ref: "#/$defs/timestamp" },
    verifierId: { $ref: "#/$defs/stableId" }
  },
  required: [
    "id",
    "projectId",
    "contractVersion",
    "protocolDigest",
    "policyEpoch",
    "tier",
    "title",
    "description",
    "status",
    "ownerId",
    "dependencies",
    "actionScopes",
    "criteria",
    "createdAt",
    "updatedAt"
  ],
  title: "TaskContract",
  type: "object"
};
const schema80 = { pattern: "^[a-z][a-z0-9_-]{2,127}$", type: "string" };
const schema82 = { pattern: "^[a-z][a-z0-9_-]*(?::[a-z][a-z0-9_-]*)*$", type: "string" };
const schema83 = {
  pattern:
    "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$",
  type: "string",
  validTimestamp: true
};
const schema92 = { pattern: "^sha256:[0-9a-f]{64}$", type: "string" };
const schema93 = {
  enum: [
    "pending",
    "offered",
    "accepted",
    "claimed",
    "in_progress",
    "ready_for_review",
    "changes_requested",
    "blocked",
    "handoff_pending",
    "approved",
    "completed",
    "failed",
    "cancelled",
    "superseded"
  ]
};
const pattern35 = new RegExp("^[a-z][a-z0-9_-]*(?::[a-z][a-z0-9_-]*)*$", "u");
const func39 = function distinctProperties(value, names) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const values = names.map((name) => value[name]);
  return values.every((entry, index) => values.indexOf(entry) === index);
};
const schema84 = {
  additionalProperties: false,
  properties: {
    description: { maxLength: 2048, minLength: 1, type: "string" },
    id: { $ref: "#/$defs/stableId" },
    required: { type: "boolean" },
    revision: { minimum: 1, type: "integer" },
    role: { $ref: "#/$defs/roleId" },
    type: { enum: ["automated", "manual", "review", "operator_gate"] }
  },
  required: ["id", "revision", "description", "role", "type", "required"],
  type: "object"
};
const schema86 = { pattern: "^[a-z][a-z0-9_-]{1,63}$", type: "string" };
const pattern38 = new RegExp("^[a-z][a-z0-9_-]{1,63}$", "u");

function validate36(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}
) {
  let vErrors = null;
  let errors = 0;
  const evaluated0 = validate36.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = undefined;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = undefined;
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.id === undefined) {
      const err0 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "id" },
        message: "must have required property '" + "id" + "'"
      };
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    }
    if (data.revision === undefined) {
      const err1 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "revision" },
        message: "must have required property '" + "revision" + "'"
      };
      if (vErrors === null) {
        vErrors = [err1];
      } else {
        vErrors.push(err1);
      }
      errors++;
    }
    if (data.description === undefined) {
      const err2 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "description" },
        message: "must have required property '" + "description" + "'"
      };
      if (vErrors === null) {
        vErrors = [err2];
      } else {
        vErrors.push(err2);
      }
      errors++;
    }
    if (data.role === undefined) {
      const err3 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "role" },
        message: "must have required property '" + "role" + "'"
      };
      if (vErrors === null) {
        vErrors = [err3];
      } else {
        vErrors.push(err3);
      }
      errors++;
    }
    if (data.type === undefined) {
      const err4 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "type" },
        message: "must have required property '" + "type" + "'"
      };
      if (vErrors === null) {
        vErrors = [err4];
      } else {
        vErrors.push(err4);
      }
      errors++;
    }
    if (data.required === undefined) {
      const err5 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "required" },
        message: "must have required property '" + "required" + "'"
      };
      if (vErrors === null) {
        vErrors = [err5];
      } else {
        vErrors.push(err5);
      }
      errors++;
    }
    for (const key0 in data) {
      if (!(
        key0 === "description" ||
        key0 === "id" ||
        key0 === "required" ||
        key0 === "revision" ||
        key0 === "role" ||
        key0 === "type"
      )) {
        const err6 = {
          instancePath,
          schemaPath: "#/additionalProperties",
          keyword: "additionalProperties",
          params: { additionalProperty: key0 },
          message: "must NOT have additional properties"
        };
        if (vErrors === null) {
          vErrors = [err6];
        } else {
          vErrors.push(err6);
        }
        errors++;
      }
    }
    if (data.description !== undefined) {
      let data0 = data.description;
      if (typeof data0 === "string") {
        if (func1(data0) > 2048) {
          const err7 = {
            instancePath: instancePath + "/description",
            schemaPath: "#/properties/description/maxLength",
            keyword: "maxLength",
            params: { limit: 2048 },
            message: "must NOT have more than 2048 characters"
          };
          if (vErrors === null) {
            vErrors = [err7];
          } else {
            vErrors.push(err7);
          }
          errors++;
        }
        if (func1(data0) < 1) {
          const err8 = {
            instancePath: instancePath + "/description",
            schemaPath: "#/properties/description/minLength",
            keyword: "minLength",
            params: { limit: 1 },
            message: "must NOT have fewer than 1 characters"
          };
          if (vErrors === null) {
            vErrors = [err8];
          } else {
            vErrors.push(err8);
          }
          errors++;
        }
      } else {
        const err9 = {
          instancePath: instancePath + "/description",
          schemaPath: "#/properties/description/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err9];
        } else {
          vErrors.push(err9);
        }
        errors++;
      }
    }
    if (data.id !== undefined) {
      let data1 = data.id;
      if (typeof data1 === "string") {
        if (!pattern5.test(data1)) {
          const err10 = {
            instancePath: instancePath + "/id",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err10];
          } else {
            vErrors.push(err10);
          }
          errors++;
        }
      } else {
        const err11 = {
          instancePath: instancePath + "/id",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err11];
        } else {
          vErrors.push(err11);
        }
        errors++;
      }
    }
    if (data.required !== undefined) {
      if (typeof data.required !== "boolean") {
        const err12 = {
          instancePath: instancePath + "/required",
          schemaPath: "#/properties/required/type",
          keyword: "type",
          params: { type: "boolean" },
          message: "must be boolean"
        };
        if (vErrors === null) {
          vErrors = [err12];
        } else {
          vErrors.push(err12);
        }
        errors++;
      }
    }
    if (data.revision !== undefined) {
      let data3 = data.revision;
      if (!(typeof data3 == "number" && !(data3 % 1) && !isNaN(data3) && isFinite(data3))) {
        const err13 = {
          instancePath: instancePath + "/revision",
          schemaPath: "#/properties/revision/type",
          keyword: "type",
          params: { type: "integer" },
          message: "must be integer"
        };
        if (vErrors === null) {
          vErrors = [err13];
        } else {
          vErrors.push(err13);
        }
        errors++;
      }
      if (typeof data3 == "number" && isFinite(data3)) {
        if (data3 < 1 || isNaN(data3)) {
          const err14 = {
            instancePath: instancePath + "/revision",
            schemaPath: "#/properties/revision/minimum",
            keyword: "minimum",
            params: { comparison: ">=", limit: 1 },
            message: "must be >= 1"
          };
          if (vErrors === null) {
            vErrors = [err14];
          } else {
            vErrors.push(err14);
          }
          errors++;
        }
      }
    }
    if (data.role !== undefined) {
      let data4 = data.role;
      if (typeof data4 === "string") {
        if (!pattern38.test(data4)) {
          const err15 = {
            instancePath: instancePath + "/role",
            schemaPath: "#/$defs/roleId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{1,63}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{1,63}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err15];
          } else {
            vErrors.push(err15);
          }
          errors++;
        }
      } else {
        const err16 = {
          instancePath: instancePath + "/role",
          schemaPath: "#/$defs/roleId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err16];
        } else {
          vErrors.push(err16);
        }
        errors++;
      }
    }
    if (data.type !== undefined) {
      let data5 = data.type;
      if (!(
        data5 === "automated" ||
        data5 === "manual" ||
        data5 === "review" ||
        data5 === "operator_gate"
      )) {
        const err17 = {
          instancePath: instancePath + "/type",
          schemaPath: "#/properties/type/enum",
          keyword: "enum",
          params: { allowedValues: schema84.properties.type.enum },
          message: "must be equal to one of the allowed values"
        };
        if (vErrors === null) {
          vErrors = [err17];
        } else {
          vErrors.push(err17);
        }
        errors++;
      }
    }
  } else {
    const err18 = {
      instancePath,
      schemaPath: "#/type",
      keyword: "type",
      params: { type: "object" },
      message: "must be object"
    };
    if (vErrors === null) {
      vErrors = [err18];
    } else {
      vErrors.push(err18);
    }
    errors++;
  }
  validate36.errors = vErrors;
  return errors === 0;
}
validate36.evaluated = { props: true, dynamicProps: false, dynamicItems: false };

function validate35(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}
) {
  /*# sourceURL="https://schemas.santyr.dev/super-agent/task-contract/v1" */ let vErrors = null;
  let errors = 0;
  const evaluated0 = validate35.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = undefined;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = undefined;
  }
  const _errs2 = errors;
  let valid1 = true;
  const _errs3 = errors;
  if (data && typeof data == "object" && !Array.isArray(data)) {
    let missing0;
    if (data.tier === undefined && (missing0 = "tier")) {
      const err0 = {};
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    } else {
      if (data.tier !== undefined) {
        if (1 !== data.tier) {
          const err1 = {};
          if (vErrors === null) {
            vErrors = [err1];
          } else {
            vErrors.push(err1);
          }
          errors++;
        }
      }
    }
  }
  var _valid0 = _errs3 === errors;
  errors = _errs2;
  if (vErrors !== null) {
    if (_errs2) {
      vErrors.length = _errs2;
    } else {
      vErrors = null;
    }
  }
  if (_valid0) {
    const _errs5 = errors;
    if (data && typeof data == "object" && !Array.isArray(data)) {
      if (data.verifierId === undefined) {
        const err2 = {
          instancePath,
          schemaPath: "#/allOf/0/then/required",
          keyword: "required",
          params: { missingProperty: "verifierId" },
          message: "must have required property '" + "verifierId" + "'"
        };
        if (vErrors === null) {
          vErrors = [err2];
        } else {
          vErrors.push(err2);
        }
        errors++;
      }
      if (data.criteria !== undefined) {
        let data1 = data.criteria;
        if (Array.isArray(data1)) {
          const _errs8 = errors;
          const len0 = data1.length;
          for (let i0 = 0; i0 < len0; i0++) {
            let data2 = data1[i0];
            const _errs9 = errors;
            if (data2 && typeof data2 == "object" && !Array.isArray(data2)) {
              if (data2.role === undefined) {
                const err3 = {
                  instancePath: instancePath + "/criteria/" + i0,
                  schemaPath: "#/allOf/0/then/properties/criteria/contains/required",
                  keyword: "required",
                  params: { missingProperty: "role" },
                  message: "must have required property '" + "role" + "'"
                };
                if (vErrors === null) {
                  vErrors = [err3];
                } else {
                  vErrors.push(err3);
                }
                errors++;
              }
              if (data2.role !== undefined) {
                if ("verifier" !== data2.role) {
                  const err4 = {
                    instancePath: instancePath + "/criteria/" + i0 + "/role",
                    schemaPath: "#/allOf/0/then/properties/criteria/contains/properties/role/const",
                    keyword: "const",
                    params: { allowedValue: "verifier" },
                    message: "must be equal to constant"
                  };
                  if (vErrors === null) {
                    vErrors = [err4];
                  } else {
                    vErrors.push(err4);
                  }
                  errors++;
                }
              }
            } else {
              const err5 = {
                instancePath: instancePath + "/criteria/" + i0,
                schemaPath: "#/allOf/0/then/properties/criteria/contains/type",
                keyword: "type",
                params: { type: "object" },
                message: "must be object"
              };
              if (vErrors === null) {
                vErrors = [err5];
              } else {
                vErrors.push(err5);
              }
              errors++;
            }
            var valid4 = _errs9 === errors;
            if (valid4) {
              break;
            }
          }
          if (!valid4) {
            const err6 = {
              instancePath: instancePath + "/criteria",
              schemaPath: "#/allOf/0/then/properties/criteria/contains",
              keyword: "contains",
              params: { minContains: 1 },
              message: "must contain at least 1 valid item(s)"
            };
            if (vErrors === null) {
              vErrors = [err6];
            } else {
              vErrors.push(err6);
            }
            errors++;
          } else {
            errors = _errs8;
            if (vErrors !== null) {
              if (_errs8) {
                vErrors.length = _errs8;
              } else {
                vErrors = null;
              }
            }
          }
        } else {
          const err7 = {
            instancePath: instancePath + "/criteria",
            schemaPath: "#/allOf/0/then/properties/criteria/type",
            keyword: "type",
            params: { type: "array" },
            message: "must be array"
          };
          if (vErrors === null) {
            vErrors = [err7];
          } else {
            vErrors.push(err7);
          }
          errors++;
        }
      }
      if (data.verifierId !== undefined) {
        let data4 = data.verifierId;
        if (typeof data4 === "string") {
          if (!pattern5.test(data4)) {
            const err8 = {
              instancePath: instancePath + "/verifierId",
              schemaPath: "#/$defs/stableId/pattern",
              keyword: "pattern",
              params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
              message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
            };
            if (vErrors === null) {
              vErrors = [err8];
            } else {
              vErrors.push(err8);
            }
            errors++;
          }
        } else {
          const err9 = {
            instancePath: instancePath + "/verifierId",
            schemaPath: "#/$defs/stableId/type",
            keyword: "type",
            params: { type: "string" },
            message: "must be string"
          };
          if (vErrors === null) {
            vErrors = [err9];
          } else {
            vErrors.push(err9);
          }
          errors++;
        }
      }
    }
    var _valid0 = _errs5 === errors;
    valid1 = _valid0;
    if (valid1) {
      var props0 = {};
      props0.criteria = true;
      props0.verifierId = true;
      props0.tier = true;
    }
  }
  if (!valid1) {
    const err10 = {
      instancePath,
      schemaPath: "#/allOf/0/if",
      keyword: "if",
      params: { failingKeyword: "then" },
      message: 'must match "then" schema'
    };
    if (vErrors === null) {
      vErrors = [err10];
    } else {
      vErrors.push(err10);
    }
    errors++;
  }
  const _errs16 = errors;
  let valid7 = true;
  const _errs17 = errors;
  if (data && typeof data == "object" && !Array.isArray(data)) {
    let missing1;
    if (data.operatorGateActorId === undefined && (missing1 = "operatorGateActorId")) {
      const err11 = {};
      if (vErrors === null) {
        vErrors = [err11];
      } else {
        vErrors.push(err11);
      }
      errors++;
    } else {
      if (data.operatorGateActorId !== undefined) {
        let data5 = data.operatorGateActorId;
        const _errs19 = errors;
        if (errors === _errs19) {
          if (typeof data5 === "string") {
            if (!pattern5.test(data5)) {
              const err12 = {};
              if (vErrors === null) {
                vErrors = [err12];
              } else {
                vErrors.push(err12);
              }
              errors++;
            }
          } else {
            const err13 = {};
            if (vErrors === null) {
              vErrors = [err13];
            } else {
              vErrors.push(err13);
            }
            errors++;
          }
        }
      }
    }
  }
  var _valid1 = _errs17 === errors;
  errors = _errs16;
  if (vErrors !== null) {
    if (_errs16) {
      vErrors.length = _errs16;
    } else {
      vErrors = null;
    }
  }
  if (_valid1) {
    const _errs21 = errors;
    if (data && typeof data == "object" && !Array.isArray(data)) {
      if (data.criteria !== undefined) {
        let data6 = data.criteria;
        if (Array.isArray(data6)) {
          const _errs24 = errors;
          const len1 = data6.length;
          for (let i1 = 0; i1 < len1; i1++) {
            let data7 = data6[i1];
            const _errs25 = errors;
            if (data7 && typeof data7 == "object" && !Array.isArray(data7)) {
              if (data7.role === undefined) {
                const err14 = {
                  instancePath: instancePath + "/criteria/" + i1,
                  schemaPath: "#/allOf/1/then/properties/criteria/contains/required",
                  keyword: "required",
                  params: { missingProperty: "role" },
                  message: "must have required property '" + "role" + "'"
                };
                if (vErrors === null) {
                  vErrors = [err14];
                } else {
                  vErrors.push(err14);
                }
                errors++;
              }
              if (data7.type === undefined) {
                const err15 = {
                  instancePath: instancePath + "/criteria/" + i1,
                  schemaPath: "#/allOf/1/then/properties/criteria/contains/required",
                  keyword: "required",
                  params: { missingProperty: "type" },
                  message: "must have required property '" + "type" + "'"
                };
                if (vErrors === null) {
                  vErrors = [err15];
                } else {
                  vErrors.push(err15);
                }
                errors++;
              }
              if (data7.role !== undefined) {
                if ("operator" !== data7.role) {
                  const err16 = {
                    instancePath: instancePath + "/criteria/" + i1 + "/role",
                    schemaPath: "#/allOf/1/then/properties/criteria/contains/properties/role/const",
                    keyword: "const",
                    params: { allowedValue: "operator" },
                    message: "must be equal to constant"
                  };
                  if (vErrors === null) {
                    vErrors = [err16];
                  } else {
                    vErrors.push(err16);
                  }
                  errors++;
                }
              }
              if (data7.type !== undefined) {
                if ("operator_gate" !== data7.type) {
                  const err17 = {
                    instancePath: instancePath + "/criteria/" + i1 + "/type",
                    schemaPath: "#/allOf/1/then/properties/criteria/contains/properties/type/const",
                    keyword: "const",
                    params: { allowedValue: "operator_gate" },
                    message: "must be equal to constant"
                  };
                  if (vErrors === null) {
                    vErrors = [err17];
                  } else {
                    vErrors.push(err17);
                  }
                  errors++;
                }
              }
            } else {
              const err18 = {
                instancePath: instancePath + "/criteria/" + i1,
                schemaPath: "#/allOf/1/then/properties/criteria/contains/type",
                keyword: "type",
                params: { type: "object" },
                message: "must be object"
              };
              if (vErrors === null) {
                vErrors = [err18];
              } else {
                vErrors.push(err18);
              }
              errors++;
            }
            var valid11 = _errs25 === errors;
            if (valid11) {
              break;
            }
          }
          if (!valid11) {
            const err19 = {
              instancePath: instancePath + "/criteria",
              schemaPath: "#/allOf/1/then/properties/criteria/contains",
              keyword: "contains",
              params: { minContains: 1 },
              message: "must contain at least 1 valid item(s)"
            };
            if (vErrors === null) {
              vErrors = [err19];
            } else {
              vErrors.push(err19);
            }
            errors++;
          } else {
            errors = _errs24;
            if (vErrors !== null) {
              if (_errs24) {
                vErrors.length = _errs24;
              } else {
                vErrors = null;
              }
            }
          }
        } else {
          const err20 = {
            instancePath: instancePath + "/criteria",
            schemaPath: "#/allOf/1/then/properties/criteria/type",
            keyword: "type",
            params: { type: "array" },
            message: "must be array"
          };
          if (vErrors === null) {
            vErrors = [err20];
          } else {
            vErrors.push(err20);
          }
          errors++;
        }
      }
    }
    var _valid1 = _errs21 === errors;
    valid7 = _valid1;
    if (valid7) {
      var props1 = {};
      props1.criteria = true;
      props1.operatorGateActorId = true;
    }
  }
  if (!valid7) {
    const err21 = {
      instancePath,
      schemaPath: "#/allOf/1/if",
      keyword: "if",
      params: { failingKeyword: "then" },
      message: 'must match "then" schema'
    };
    if (vErrors === null) {
      vErrors = [err21];
    } else {
      vErrors.push(err21);
    }
    errors++;
  }
  if (props0 !== true && props1 !== undefined) {
    if (props1 === true) {
      props0 = true;
    } else {
      props0 = props0 || {};
      Object.assign(props0, props1);
    }
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.id === undefined) {
      const err22 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "id" },
        message: "must have required property '" + "id" + "'"
      };
      if (vErrors === null) {
        vErrors = [err22];
      } else {
        vErrors.push(err22);
      }
      errors++;
    }
    if (data.projectId === undefined) {
      const err23 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "projectId" },
        message: "must have required property '" + "projectId" + "'"
      };
      if (vErrors === null) {
        vErrors = [err23];
      } else {
        vErrors.push(err23);
      }
      errors++;
    }
    if (data.contractVersion === undefined) {
      const err24 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "contractVersion" },
        message: "must have required property '" + "contractVersion" + "'"
      };
      if (vErrors === null) {
        vErrors = [err24];
      } else {
        vErrors.push(err24);
      }
      errors++;
    }
    if (data.protocolDigest === undefined) {
      const err25 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "protocolDigest" },
        message: "must have required property '" + "protocolDigest" + "'"
      };
      if (vErrors === null) {
        vErrors = [err25];
      } else {
        vErrors.push(err25);
      }
      errors++;
    }
    if (data.policyEpoch === undefined) {
      const err26 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "policyEpoch" },
        message: "must have required property '" + "policyEpoch" + "'"
      };
      if (vErrors === null) {
        vErrors = [err26];
      } else {
        vErrors.push(err26);
      }
      errors++;
    }
    if (data.tier === undefined) {
      const err27 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "tier" },
        message: "must have required property '" + "tier" + "'"
      };
      if (vErrors === null) {
        vErrors = [err27];
      } else {
        vErrors.push(err27);
      }
      errors++;
    }
    if (data.title === undefined) {
      const err28 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "title" },
        message: "must have required property '" + "title" + "'"
      };
      if (vErrors === null) {
        vErrors = [err28];
      } else {
        vErrors.push(err28);
      }
      errors++;
    }
    if (data.description === undefined) {
      const err29 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "description" },
        message: "must have required property '" + "description" + "'"
      };
      if (vErrors === null) {
        vErrors = [err29];
      } else {
        vErrors.push(err29);
      }
      errors++;
    }
    if (data.status === undefined) {
      const err30 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "status" },
        message: "must have required property '" + "status" + "'"
      };
      if (vErrors === null) {
        vErrors = [err30];
      } else {
        vErrors.push(err30);
      }
      errors++;
    }
    if (data.ownerId === undefined) {
      const err31 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "ownerId" },
        message: "must have required property '" + "ownerId" + "'"
      };
      if (vErrors === null) {
        vErrors = [err31];
      } else {
        vErrors.push(err31);
      }
      errors++;
    }
    if (data.dependencies === undefined) {
      const err32 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "dependencies" },
        message: "must have required property '" + "dependencies" + "'"
      };
      if (vErrors === null) {
        vErrors = [err32];
      } else {
        vErrors.push(err32);
      }
      errors++;
    }
    if (data.actionScopes === undefined) {
      const err33 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "actionScopes" },
        message: "must have required property '" + "actionScopes" + "'"
      };
      if (vErrors === null) {
        vErrors = [err33];
      } else {
        vErrors.push(err33);
      }
      errors++;
    }
    if (data.criteria === undefined) {
      const err34 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "criteria" },
        message: "must have required property '" + "criteria" + "'"
      };
      if (vErrors === null) {
        vErrors = [err34];
      } else {
        vErrors.push(err34);
      }
      errors++;
    }
    if (data.createdAt === undefined) {
      const err35 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "createdAt" },
        message: "must have required property '" + "createdAt" + "'"
      };
      if (vErrors === null) {
        vErrors = [err35];
      } else {
        vErrors.push(err35);
      }
      errors++;
    }
    if (data.updatedAt === undefined) {
      const err36 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "updatedAt" },
        message: "must have required property '" + "updatedAt" + "'"
      };
      if (vErrors === null) {
        vErrors = [err36];
      } else {
        vErrors.push(err36);
      }
      errors++;
    }
    for (const key0 in data) {
      if (!func7.call(schema79.properties, key0)) {
        const err37 = {
          instancePath,
          schemaPath: "#/additionalProperties",
          keyword: "additionalProperties",
          params: { additionalProperty: key0 },
          message: "must NOT have additional properties"
        };
        if (vErrors === null) {
          vErrors = [err37];
        } else {
          vErrors.push(err37);
        }
        errors++;
      }
    }
    if (data.actionScopes !== undefined) {
      let data10 = data.actionScopes;
      if (Array.isArray(data10)) {
        const len2 = data10.length;
        for (let i2 = 0; i2 < len2; i2++) {
          let data11 = data10[i2];
          if (typeof data11 === "string") {
            if (!pattern35.test(data11)) {
              const err38 = {
                instancePath: instancePath + "/actionScopes/" + i2,
                schemaPath: "#/$defs/actionScope/pattern",
                keyword: "pattern",
                params: { pattern: "^[a-z][a-z0-9_-]*(?::[a-z][a-z0-9_-]*)*$" },
                message: 'must match pattern "' + "^[a-z][a-z0-9_-]*(?::[a-z][a-z0-9_-]*)*$" + '"'
              };
              if (vErrors === null) {
                vErrors = [err38];
              } else {
                vErrors.push(err38);
              }
              errors++;
            }
          } else {
            const err39 = {
              instancePath: instancePath + "/actionScopes/" + i2,
              schemaPath: "#/$defs/actionScope/type",
              keyword: "type",
              params: { type: "string" },
              message: "must be string"
            };
            if (vErrors === null) {
              vErrors = [err39];
            } else {
              vErrors.push(err39);
            }
            errors++;
          }
        }
        let i3 = data10.length;
        let j0;
        if (i3 > 1) {
          outer0: for (; i3--;) {
            for (j0 = i3; j0--;) {
              if (func0(data10[i3], data10[j0])) {
                const err40 = {
                  instancePath: instancePath + "/actionScopes",
                  schemaPath: "#/properties/actionScopes/uniqueItems",
                  keyword: "uniqueItems",
                  params: { i: i3, j: j0 },
                  message:
                    "must NOT have duplicate items (items ## " +
                    j0 +
                    " and " +
                    i3 +
                    " are identical)"
                };
                if (vErrors === null) {
                  vErrors = [err40];
                } else {
                  vErrors.push(err40);
                }
                errors++;
                break outer0;
              }
            }
          }
        }
      } else {
        const err41 = {
          instancePath: instancePath + "/actionScopes",
          schemaPath: "#/properties/actionScopes/type",
          keyword: "type",
          params: { type: "array" },
          message: "must be array"
        };
        if (vErrors === null) {
          vErrors = [err41];
        } else {
          vErrors.push(err41);
        }
        errors++;
      }
    }
    if (data.contractVersion !== undefined) {
      let data12 = data.contractVersion;
      if (!(typeof data12 == "number" && !(data12 % 1) && !isNaN(data12) && isFinite(data12))) {
        const err42 = {
          instancePath: instancePath + "/contractVersion",
          schemaPath: "#/properties/contractVersion/type",
          keyword: "type",
          params: { type: "integer" },
          message: "must be integer"
        };
        if (vErrors === null) {
          vErrors = [err42];
        } else {
          vErrors.push(err42);
        }
        errors++;
      }
      if (typeof data12 == "number" && isFinite(data12)) {
        if (data12 < 1 || isNaN(data12)) {
          const err43 = {
            instancePath: instancePath + "/contractVersion",
            schemaPath: "#/properties/contractVersion/minimum",
            keyword: "minimum",
            params: { comparison: ">=", limit: 1 },
            message: "must be >= 1"
          };
          if (vErrors === null) {
            vErrors = [err43];
          } else {
            vErrors.push(err43);
          }
          errors++;
        }
      }
    }
    if (data.createdAt !== undefined) {
      let data13 = data.createdAt;
      if (typeof data13 === "string") {
        if (!pattern4.test(data13)) {
          const err44 = {
            instancePath: instancePath + "/createdAt",
            schemaPath: "#/$defs/timestamp/pattern",
            keyword: "pattern",
            params: {
              pattern:
                "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$"
            },
            message:
              'must match pattern "' +
              "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$" +
              '"'
          };
          if (vErrors === null) {
            vErrors = [err44];
          } else {
            vErrors.push(err44);
          }
          errors++;
        }
        if (!func8(data13, true)) {
          const err45 = {
            instancePath: instancePath + "/createdAt",
            schemaPath: "#/$defs/timestamp/validTimestamp",
            keyword: "validTimestamp",
            params: {},
            message: 'must pass "validTimestamp" keyword validation'
          };
          if (vErrors === null) {
            vErrors = [err45];
          } else {
            vErrors.push(err45);
          }
          errors++;
        }
      } else {
        const err46 = {
          instancePath: instancePath + "/createdAt",
          schemaPath: "#/$defs/timestamp/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err46];
        } else {
          vErrors.push(err46);
        }
        errors++;
      }
    }
    if (data.criteria !== undefined) {
      let data14 = data.criteria;
      if (Array.isArray(data14)) {
        if (data14.length < 1) {
          const err47 = {
            instancePath: instancePath + "/criteria",
            schemaPath: "#/properties/criteria/minItems",
            keyword: "minItems",
            params: { limit: 1 },
            message: "must NOT have fewer than 1 items"
          };
          if (vErrors === null) {
            vErrors = [err47];
          } else {
            vErrors.push(err47);
          }
          errors++;
        }
        const len3 = data14.length;
        for (let i4 = 0; i4 < len3; i4++) {
          if (
            !validate36(data14[i4], {
              instancePath: instancePath + "/criteria/" + i4,
              parentData: data14,
              parentDataProperty: i4,
              rootData,
              dynamicAnchors
            })
          ) {
            vErrors = vErrors === null ? validate36.errors : vErrors.concat(validate36.errors);
            errors = vErrors.length;
          }
        }
      } else {
        const err48 = {
          instancePath: instancePath + "/criteria",
          schemaPath: "#/properties/criteria/type",
          keyword: "type",
          params: { type: "array" },
          message: "must be array"
        };
        if (vErrors === null) {
          vErrors = [err48];
        } else {
          vErrors.push(err48);
        }
        errors++;
      }
    }
    if (data.dependencies !== undefined) {
      let data16 = data.dependencies;
      if (Array.isArray(data16)) {
        const len4 = data16.length;
        for (let i5 = 0; i5 < len4; i5++) {
          let data17 = data16[i5];
          if (typeof data17 === "string") {
            if (!pattern5.test(data17)) {
              const err49 = {
                instancePath: instancePath + "/dependencies/" + i5,
                schemaPath: "#/$defs/stableId/pattern",
                keyword: "pattern",
                params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
                message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
              };
              if (vErrors === null) {
                vErrors = [err49];
              } else {
                vErrors.push(err49);
              }
              errors++;
            }
          } else {
            const err50 = {
              instancePath: instancePath + "/dependencies/" + i5,
              schemaPath: "#/$defs/stableId/type",
              keyword: "type",
              params: { type: "string" },
              message: "must be string"
            };
            if (vErrors === null) {
              vErrors = [err50];
            } else {
              vErrors.push(err50);
            }
            errors++;
          }
        }
        let i6 = data16.length;
        let j1;
        if (i6 > 1) {
          outer1: for (; i6--;) {
            for (j1 = i6; j1--;) {
              if (func0(data16[i6], data16[j1])) {
                const err51 = {
                  instancePath: instancePath + "/dependencies",
                  schemaPath: "#/properties/dependencies/uniqueItems",
                  keyword: "uniqueItems",
                  params: { i: i6, j: j1 },
                  message:
                    "must NOT have duplicate items (items ## " +
                    j1 +
                    " and " +
                    i6 +
                    " are identical)"
                };
                if (vErrors === null) {
                  vErrors = [err51];
                } else {
                  vErrors.push(err51);
                }
                errors++;
                break outer1;
              }
            }
          }
        }
      } else {
        const err52 = {
          instancePath: instancePath + "/dependencies",
          schemaPath: "#/properties/dependencies/type",
          keyword: "type",
          params: { type: "array" },
          message: "must be array"
        };
        if (vErrors === null) {
          vErrors = [err52];
        } else {
          vErrors.push(err52);
        }
        errors++;
      }
    }
    if (data.description !== undefined) {
      let data18 = data.description;
      if (typeof data18 === "string") {
        if (func1(data18) > 8192) {
          const err53 = {
            instancePath: instancePath + "/description",
            schemaPath: "#/properties/description/maxLength",
            keyword: "maxLength",
            params: { limit: 8192 },
            message: "must NOT have more than 8192 characters"
          };
          if (vErrors === null) {
            vErrors = [err53];
          } else {
            vErrors.push(err53);
          }
          errors++;
        }
        if (func1(data18) < 1) {
          const err54 = {
            instancePath: instancePath + "/description",
            schemaPath: "#/properties/description/minLength",
            keyword: "minLength",
            params: { limit: 1 },
            message: "must NOT have fewer than 1 characters"
          };
          if (vErrors === null) {
            vErrors = [err54];
          } else {
            vErrors.push(err54);
          }
          errors++;
        }
      } else {
        const err55 = {
          instancePath: instancePath + "/description",
          schemaPath: "#/properties/description/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err55];
        } else {
          vErrors.push(err55);
        }
        errors++;
      }
    }
    if (data.id !== undefined) {
      let data19 = data.id;
      if (typeof data19 === "string") {
        if (!pattern5.test(data19)) {
          const err56 = {
            instancePath: instancePath + "/id",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err56];
          } else {
            vErrors.push(err56);
          }
          errors++;
        }
      } else {
        const err57 = {
          instancePath: instancePath + "/id",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err57];
        } else {
          vErrors.push(err57);
        }
        errors++;
      }
    }
    if (data.operatorGateActorId !== undefined) {
      let data20 = data.operatorGateActorId;
      if (typeof data20 === "string") {
        if (!pattern5.test(data20)) {
          const err58 = {
            instancePath: instancePath + "/operatorGateActorId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err58];
          } else {
            vErrors.push(err58);
          }
          errors++;
        }
      } else {
        const err59 = {
          instancePath: instancePath + "/operatorGateActorId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err59];
        } else {
          vErrors.push(err59);
        }
        errors++;
      }
    }
    if (data.ownerId !== undefined) {
      let data21 = data.ownerId;
      if (typeof data21 === "string") {
        if (!pattern5.test(data21)) {
          const err60 = {
            instancePath: instancePath + "/ownerId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err60];
          } else {
            vErrors.push(err60);
          }
          errors++;
        }
      } else {
        const err61 = {
          instancePath: instancePath + "/ownerId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err61];
        } else {
          vErrors.push(err61);
        }
        errors++;
      }
    }
    if (data.policyEpoch !== undefined) {
      let data22 = data.policyEpoch;
      if (!(typeof data22 == "number" && !(data22 % 1) && !isNaN(data22) && isFinite(data22))) {
        const err62 = {
          instancePath: instancePath + "/policyEpoch",
          schemaPath: "#/properties/policyEpoch/type",
          keyword: "type",
          params: { type: "integer" },
          message: "must be integer"
        };
        if (vErrors === null) {
          vErrors = [err62];
        } else {
          vErrors.push(err62);
        }
        errors++;
      }
      if (typeof data22 == "number" && isFinite(data22)) {
        if (data22 < 1 || isNaN(data22)) {
          const err63 = {
            instancePath: instancePath + "/policyEpoch",
            schemaPath: "#/properties/policyEpoch/minimum",
            keyword: "minimum",
            params: { comparison: ">=", limit: 1 },
            message: "must be >= 1"
          };
          if (vErrors === null) {
            vErrors = [err63];
          } else {
            vErrors.push(err63);
          }
          errors++;
        }
      }
    }
    if (data.projectId !== undefined) {
      let data23 = data.projectId;
      if (typeof data23 === "string") {
        if (!pattern5.test(data23)) {
          const err64 = {
            instancePath: instancePath + "/projectId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err64];
          } else {
            vErrors.push(err64);
          }
          errors++;
        }
      } else {
        const err65 = {
          instancePath: instancePath + "/projectId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err65];
        } else {
          vErrors.push(err65);
        }
        errors++;
      }
    }
    if (data.protocolDigest !== undefined) {
      let data24 = data.protocolDigest;
      if (typeof data24 === "string") {
        if (!pattern19.test(data24)) {
          const err66 = {
            instancePath: instancePath + "/protocolDigest",
            schemaPath: "#/$defs/digest/pattern",
            keyword: "pattern",
            params: { pattern: "^sha256:[0-9a-f]{64}$" },
            message: 'must match pattern "' + "^sha256:[0-9a-f]{64}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err66];
          } else {
            vErrors.push(err66);
          }
          errors++;
        }
      } else {
        const err67 = {
          instancePath: instancePath + "/protocolDigest",
          schemaPath: "#/$defs/digest/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err67];
        } else {
          vErrors.push(err67);
        }
        errors++;
      }
    }
    if (data.status !== undefined) {
      let data25 = data.status;
      if (!(
        data25 === "pending" ||
        data25 === "offered" ||
        data25 === "accepted" ||
        data25 === "claimed" ||
        data25 === "in_progress" ||
        data25 === "ready_for_review" ||
        data25 === "changes_requested" ||
        data25 === "blocked" ||
        data25 === "handoff_pending" ||
        data25 === "approved" ||
        data25 === "completed" ||
        data25 === "failed" ||
        data25 === "cancelled" ||
        data25 === "superseded"
      )) {
        const err68 = {
          instancePath: instancePath + "/status",
          schemaPath: "#/$defs/taskStatus/enum",
          keyword: "enum",
          params: { allowedValues: schema93.enum },
          message: "must be equal to one of the allowed values"
        };
        if (vErrors === null) {
          vErrors = [err68];
        } else {
          vErrors.push(err68);
        }
        errors++;
      }
    }
    if (data.tier !== undefined) {
      let data26 = data.tier;
      if (!(typeof data26 == "number" && !(data26 % 1) && !isNaN(data26) && isFinite(data26))) {
        const err69 = {
          instancePath: instancePath + "/tier",
          schemaPath: "#/properties/tier/type",
          keyword: "type",
          params: { type: "integer" },
          message: "must be integer"
        };
        if (vErrors === null) {
          vErrors = [err69];
        } else {
          vErrors.push(err69);
        }
        errors++;
      }
      if (!(data26 === 1 || data26 === 2 || data26 === 3)) {
        const err70 = {
          instancePath: instancePath + "/tier",
          schemaPath: "#/properties/tier/enum",
          keyword: "enum",
          params: { allowedValues: schema79.properties.tier.enum },
          message: "must be equal to one of the allowed values"
        };
        if (vErrors === null) {
          vErrors = [err70];
        } else {
          vErrors.push(err70);
        }
        errors++;
      }
    }
    if (data.title !== undefined) {
      let data27 = data.title;
      if (typeof data27 === "string") {
        if (func1(data27) > 256) {
          const err71 = {
            instancePath: instancePath + "/title",
            schemaPath: "#/properties/title/maxLength",
            keyword: "maxLength",
            params: { limit: 256 },
            message: "must NOT have more than 256 characters"
          };
          if (vErrors === null) {
            vErrors = [err71];
          } else {
            vErrors.push(err71);
          }
          errors++;
        }
        if (func1(data27) < 1) {
          const err72 = {
            instancePath: instancePath + "/title",
            schemaPath: "#/properties/title/minLength",
            keyword: "minLength",
            params: { limit: 1 },
            message: "must NOT have fewer than 1 characters"
          };
          if (vErrors === null) {
            vErrors = [err72];
          } else {
            vErrors.push(err72);
          }
          errors++;
        }
      } else {
        const err73 = {
          instancePath: instancePath + "/title",
          schemaPath: "#/properties/title/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err73];
        } else {
          vErrors.push(err73);
        }
        errors++;
      }
    }
    if (data.updatedAt !== undefined) {
      let data28 = data.updatedAt;
      if (typeof data28 === "string") {
        if (!pattern4.test(data28)) {
          const err74 = {
            instancePath: instancePath + "/updatedAt",
            schemaPath: "#/$defs/timestamp/pattern",
            keyword: "pattern",
            params: {
              pattern:
                "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$"
            },
            message:
              'must match pattern "' +
              "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$" +
              '"'
          };
          if (vErrors === null) {
            vErrors = [err74];
          } else {
            vErrors.push(err74);
          }
          errors++;
        }
        if (!func8(data28, true)) {
          const err75 = {
            instancePath: instancePath + "/updatedAt",
            schemaPath: "#/$defs/timestamp/validTimestamp",
            keyword: "validTimestamp",
            params: {},
            message: 'must pass "validTimestamp" keyword validation'
          };
          if (vErrors === null) {
            vErrors = [err75];
          } else {
            vErrors.push(err75);
          }
          errors++;
        }
      } else {
        const err76 = {
          instancePath: instancePath + "/updatedAt",
          schemaPath: "#/$defs/timestamp/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err76];
        } else {
          vErrors.push(err76);
        }
        errors++;
      }
    }
    if (data.verifierId !== undefined) {
      let data29 = data.verifierId;
      if (typeof data29 === "string") {
        if (!pattern5.test(data29)) {
          const err77 = {
            instancePath: instancePath + "/verifierId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err77];
          } else {
            vErrors.push(err77);
          }
          errors++;
        }
      } else {
        const err78 = {
          instancePath: instancePath + "/verifierId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err78];
        } else {
          vErrors.push(err78);
        }
        errors++;
      }
    }
    if (!func39(data, ["ownerId", "verifierId"])) {
      const err79 = {
        instancePath,
        schemaPath: "#/distinctProperties",
        keyword: "distinctProperties",
        params: {},
        message: 'must pass "distinctProperties" keyword validation'
      };
      if (vErrors === null) {
        vErrors = [err79];
      } else {
        vErrors.push(err79);
      }
      errors++;
    }
    if (
      !func10(data, [
        {
          allowEqual: true,
          comparator: "timestamp",
          lowerProperty: "createdAt",
          upperProperty: "updatedAt"
        }
      ])
    ) {
      const err80 = {
        instancePath,
        schemaPath: "#/orderedProperties",
        keyword: "orderedProperties",
        params: {},
        message: 'must pass "orderedProperties" keyword validation'
      };
      if (vErrors === null) {
        vErrors = [err80];
      } else {
        vErrors.push(err80);
      }
      errors++;
    }
  } else {
    const err81 = {
      instancePath,
      schemaPath: "#/type",
      keyword: "type",
      params: { type: "object" },
      message: "must be object"
    };
    if (vErrors === null) {
      vErrors = [err81];
    } else {
      vErrors.push(err81);
    }
    errors++;
  }
  validate35.errors = vErrors;
  return errors === 0;
}
validate35.evaluated = { props: true, dynamicProps: false, dynamicItems: false };

export const validateTeamCapacity = validate38;
const schema96 = {
  $defs: {
    acknowledgement: {
      additionalProperties: false,
      properties: {
        at: { $ref: "#/$defs/timestamp" },
        state: { enum: ["originator", "acknowledged"] }
      },
      required: ["state", "at"],
      type: "object"
    },
    activeActor: {
      additionalProperties: false,
      allOf: [
        {
          else: {
            properties: {
              acknowledgement: {
                properties: { state: { const: "acknowledged" } },
                required: ["state"],
                type: "object"
              }
            }
          },
          if: { properties: { actorRole: { const: "supervisor" } }, required: ["actorRole"] },
          then: {
            properties: {
              acknowledgement: {
                properties: { state: { const: "originator" } },
                required: ["state"],
                type: "object"
              }
            }
          }
        },
        {
          if: {
            properties: {
              capacitySnapshots: {
                contains: {
                  properties: {
                    state: { enum: ["fresh_unknown", "stale_known", "stale_unknown"] }
                  },
                  required: ["state"],
                  type: "object"
                },
                type: "array"
              }
            },
            required: ["capacitySnapshots"]
          },
          then: { properties: { schedulingState: { const: "constrained" } } }
        }
      ],
      properties: {
        acknowledgement: { $ref: "#/$defs/acknowledgement" },
        actorId: { $ref: "#/$defs/stableId" },
        actorRole: { enum: ["supervisor", "worker"] },
        adjustment: { $ref: "#/$defs/adjustment" },
        capacitySnapshots: {
          items: { $ref: "#/$defs/capacitySnapshotPointer" },
          minItems: 1,
          type: "array",
          uniqueItemProperties: [["snapshotId"], ["capacityPoolId"]],
          uniqueItems: true
        },
        consideredSnapshotIds: {
          items: { $ref: "#/$defs/stableId" },
          minItems: 2,
          type: "array",
          uniqueItems: true
        },
        reasonCodes: {
          items: {
            enum: [
              "self_capacity_sufficient",
              "self_capacity_unknown",
              "self_capacity_stale",
              "coworker_capacity_unknown",
              "coworker_capacity_stale",
              "shared_pool_low",
              "context_pressure",
              "rate_limited",
              "repeated_tool_errors",
              "compaction_handoff_needed",
              "queue_backlog",
              "review_backlog",
              "verifier_reserve",
              "recovery_reserve"
            ]
          },
          minItems: 1,
          type: "array",
          uniqueItems: true
        },
        schedulingState: { enum: ["available", "constrained"] }
      },
      required: [
        "actorId",
        "actorRole",
        "capacitySnapshots",
        "schedulingState",
        "acknowledgement",
        "consideredSnapshotIds",
        "reasonCodes",
        "adjustment"
      ],
      type: "object"
    },
    adjustment: {
      additionalProperties: false,
      properties: {
        authorityExpansion: { const: false },
        checkpointHandoff: { enum: ["normal", "checkpoint_soon", "handoff_now"] },
        concurrencyLimit: { minimum: 0, type: "integer" },
        crossWorkerRequests: { enum: ["normal", "coalesce", "checkpoint_only"] },
        supervisorRequest: { enum: ["none", "reassign", "spawn"] },
        taskRequests: { enum: ["proceed", "reduce", "pause"] },
        verifierRecoveryReserve: { enum: ["preserve", "increase", "stop_without_reserve"] }
      },
      required: [
        "taskRequests",
        "crossWorkerRequests",
        "concurrencyLimit",
        "checkpointHandoff",
        "verifierRecoveryReserve",
        "supervisorRequest",
        "authorityExpansion"
      ],
      type: "object"
    },
    capacityPool: {
      additionalProperties: false,
      properties: {
        actorIds: {
          items: { $ref: "#/$defs/stableId" },
          minItems: 1,
          type: "array",
          uniqueItems: true
        },
        capacityPoolId: { $ref: "#/$defs/stableId" },
        reservePolicy: { const: "verifier_and_recovery_protected" },
        snapshotIds: {
          items: { $ref: "#/$defs/stableId" },
          minItems: 1,
          type: "array",
          uniqueItems: true
        },
        state: { enum: ["available", "constrained", "unknown"] }
      },
      required: ["capacityPoolId", "snapshotIds", "actorIds", "state", "reservePolicy"],
      type: "object"
    },
    capacitySnapshotPointer: {
      additionalProperties: false,
      properties: {
        capacityPoolId: { $ref: "#/$defs/stableId" },
        snapshotId: { $ref: "#/$defs/stableId" },
        state: { enum: ["fresh_known", "fresh_unknown", "stale_known", "stale_unknown"] }
      },
      required: ["snapshotId", "capacityPoolId", "state"],
      type: "object"
    },
    stableId: { pattern: "^[a-z][a-z0-9_-]{2,127}$", type: "string" },
    timestamp: {
      pattern:
        "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$",
      type: "string",
      validTimestamp: true
    }
  },
  $id: "https://schemas.santyr.dev/super-agent/team-capacity/v1",
  $schema: "https://schemas.santyr.dev/super-agent/meta/2020-12",
  additionalProperties: false,
  allOf: [
    {
      if: {
        properties: {
          capacityPools: {
            contains: {
              properties: { state: { enum: ["constrained", "unknown"] } },
              required: ["state"],
              type: "object"
            },
            type: "array"
          }
        },
        required: ["capacityPools"]
      },
      then: {
        properties: {
          activeActors: {
            items: {
              properties: { schedulingState: { const: "constrained" } },
              required: ["schedulingState"],
              type: "object"
            },
            type: "array"
          }
        }
      }
    }
  ],
  orderedProperties: [
    {
      allowEqual: false,
      comparator: "timestamp",
      lowerProperty: "builtAt",
      upperProperty: "expiresAt"
    }
  ],
  properties: {
    activeActors: {
      contains: {
        properties: { actorRole: { const: "supervisor" } },
        required: ["actorRole"],
        type: "object"
      },
      items: { $ref: "#/$defs/activeActor" },
      maxContains: 1,
      minContains: 1,
      minItems: 2,
      type: "array",
      uniqueItemProperties: [["actorId"]],
      uniqueItems: true
    },
    builtAt: { $ref: "#/$defs/timestamp" },
    capacityPools: {
      items: { $ref: "#/$defs/capacityPool" },
      minItems: 1,
      type: "array",
      uniqueItemProperties: [["capacityPoolId"]],
      uniqueItems: true
    },
    durability: {
      additionalProperties: false,
      properties: {
        decisionRecords: { const: "snapshot_pointers_and_reasons" },
        exactUsage: { const: "ephemeral_only" }
      },
      required: ["exactUsage", "decisionRecords"],
      type: "object"
    },
    expiresAt: { $ref: "#/$defs/timestamp" },
    supervisorActorId: { $ref: "#/$defs/stableId" },
    viewId: { $ref: "#/$defs/stableId" }
  },
  required: [
    "viewId",
    "supervisorActorId",
    "activeActors",
    "capacityPools",
    "durability",
    "builtAt",
    "expiresAt"
  ],
  title: "TeamCapacityView",
  type: "object"
};
const schema99 = {
  pattern:
    "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$",
  type: "string",
  validTimestamp: true
};
const schema100 = { pattern: "^[a-z][a-z0-9_-]{2,127}$", type: "string" };
const schema97 = {
  additionalProperties: false,
  allOf: [
    {
      else: {
        properties: {
          acknowledgement: {
            properties: { state: { const: "acknowledged" } },
            required: ["state"],
            type: "object"
          }
        }
      },
      if: { properties: { actorRole: { const: "supervisor" } }, required: ["actorRole"] },
      then: {
        properties: {
          acknowledgement: {
            properties: { state: { const: "originator" } },
            required: ["state"],
            type: "object"
          }
        }
      }
    },
    {
      if: {
        properties: {
          capacitySnapshots: {
            contains: {
              properties: { state: { enum: ["fresh_unknown", "stale_known", "stale_unknown"] } },
              required: ["state"],
              type: "object"
            },
            type: "array"
          }
        },
        required: ["capacitySnapshots"]
      },
      then: { properties: { schedulingState: { const: "constrained" } } }
    }
  ],
  properties: {
    acknowledgement: { $ref: "#/$defs/acknowledgement" },
    actorId: { $ref: "#/$defs/stableId" },
    actorRole: { enum: ["supervisor", "worker"] },
    adjustment: { $ref: "#/$defs/adjustment" },
    capacitySnapshots: {
      items: { $ref: "#/$defs/capacitySnapshotPointer" },
      minItems: 1,
      type: "array",
      uniqueItemProperties: [["snapshotId"], ["capacityPoolId"]],
      uniqueItems: true
    },
    consideredSnapshotIds: {
      items: { $ref: "#/$defs/stableId" },
      minItems: 2,
      type: "array",
      uniqueItems: true
    },
    reasonCodes: {
      items: {
        enum: [
          "self_capacity_sufficient",
          "self_capacity_unknown",
          "self_capacity_stale",
          "coworker_capacity_unknown",
          "coworker_capacity_stale",
          "shared_pool_low",
          "context_pressure",
          "rate_limited",
          "repeated_tool_errors",
          "compaction_handoff_needed",
          "queue_backlog",
          "review_backlog",
          "verifier_reserve",
          "recovery_reserve"
        ]
      },
      minItems: 1,
      type: "array",
      uniqueItems: true
    },
    schedulingState: { enum: ["available", "constrained"] }
  },
  required: [
    "actorId",
    "actorRole",
    "capacitySnapshots",
    "schedulingState",
    "acknowledgement",
    "consideredSnapshotIds",
    "reasonCodes",
    "adjustment"
  ],
  type: "object"
};
const schema101 = {
  additionalProperties: false,
  properties: {
    authorityExpansion: { const: false },
    checkpointHandoff: { enum: ["normal", "checkpoint_soon", "handoff_now"] },
    concurrencyLimit: { minimum: 0, type: "integer" },
    crossWorkerRequests: { enum: ["normal", "coalesce", "checkpoint_only"] },
    supervisorRequest: { enum: ["none", "reassign", "spawn"] },
    taskRequests: { enum: ["proceed", "reduce", "pause"] },
    verifierRecoveryReserve: { enum: ["preserve", "increase", "stop_without_reserve"] }
  },
  required: [
    "taskRequests",
    "crossWorkerRequests",
    "concurrencyLimit",
    "checkpointHandoff",
    "verifierRecoveryReserve",
    "supervisorRequest",
    "authorityExpansion"
  ],
  type: "object"
};
const schema98 = {
  additionalProperties: false,
  properties: {
    at: { $ref: "#/$defs/timestamp" },
    state: { enum: ["originator", "acknowledged"] }
  },
  required: ["state", "at"],
  type: "object"
};

function validate40(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}
) {
  let vErrors = null;
  let errors = 0;
  const evaluated0 = validate40.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = undefined;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = undefined;
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.state === undefined) {
      const err0 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "state" },
        message: "must have required property '" + "state" + "'"
      };
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    }
    if (data.at === undefined) {
      const err1 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "at" },
        message: "must have required property '" + "at" + "'"
      };
      if (vErrors === null) {
        vErrors = [err1];
      } else {
        vErrors.push(err1);
      }
      errors++;
    }
    for (const key0 in data) {
      if (!(key0 === "at" || key0 === "state")) {
        const err2 = {
          instancePath,
          schemaPath: "#/additionalProperties",
          keyword: "additionalProperties",
          params: { additionalProperty: key0 },
          message: "must NOT have additional properties"
        };
        if (vErrors === null) {
          vErrors = [err2];
        } else {
          vErrors.push(err2);
        }
        errors++;
      }
    }
    if (data.at !== undefined) {
      let data0 = data.at;
      if (typeof data0 === "string") {
        if (!pattern4.test(data0)) {
          const err3 = {
            instancePath: instancePath + "/at",
            schemaPath: "#/$defs/timestamp/pattern",
            keyword: "pattern",
            params: {
              pattern:
                "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$"
            },
            message:
              'must match pattern "' +
              "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$" +
              '"'
          };
          if (vErrors === null) {
            vErrors = [err3];
          } else {
            vErrors.push(err3);
          }
          errors++;
        }
        if (!func8(data0, true)) {
          const err4 = {
            instancePath: instancePath + "/at",
            schemaPath: "#/$defs/timestamp/validTimestamp",
            keyword: "validTimestamp",
            params: {},
            message: 'must pass "validTimestamp" keyword validation'
          };
          if (vErrors === null) {
            vErrors = [err4];
          } else {
            vErrors.push(err4);
          }
          errors++;
        }
      } else {
        const err5 = {
          instancePath: instancePath + "/at",
          schemaPath: "#/$defs/timestamp/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err5];
        } else {
          vErrors.push(err5);
        }
        errors++;
      }
    }
    if (data.state !== undefined) {
      let data1 = data.state;
      if (!(data1 === "originator" || data1 === "acknowledged")) {
        const err6 = {
          instancePath: instancePath + "/state",
          schemaPath: "#/properties/state/enum",
          keyword: "enum",
          params: { allowedValues: schema98.properties.state.enum },
          message: "must be equal to one of the allowed values"
        };
        if (vErrors === null) {
          vErrors = [err6];
        } else {
          vErrors.push(err6);
        }
        errors++;
      }
    }
  } else {
    const err7 = {
      instancePath,
      schemaPath: "#/type",
      keyword: "type",
      params: { type: "object" },
      message: "must be object"
    };
    if (vErrors === null) {
      vErrors = [err7];
    } else {
      vErrors.push(err7);
    }
    errors++;
  }
  validate40.errors = vErrors;
  return errors === 0;
}
validate40.evaluated = { props: true, dynamicProps: false, dynamicItems: false };

const schema102 = {
  additionalProperties: false,
  properties: {
    capacityPoolId: { $ref: "#/$defs/stableId" },
    snapshotId: { $ref: "#/$defs/stableId" },
    state: { enum: ["fresh_known", "fresh_unknown", "stale_known", "stale_unknown"] }
  },
  required: ["snapshotId", "capacityPoolId", "state"],
  type: "object"
};

function validate42(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}
) {
  let vErrors = null;
  let errors = 0;
  const evaluated0 = validate42.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = undefined;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = undefined;
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.snapshotId === undefined) {
      const err0 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "snapshotId" },
        message: "must have required property '" + "snapshotId" + "'"
      };
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    }
    if (data.capacityPoolId === undefined) {
      const err1 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "capacityPoolId" },
        message: "must have required property '" + "capacityPoolId" + "'"
      };
      if (vErrors === null) {
        vErrors = [err1];
      } else {
        vErrors.push(err1);
      }
      errors++;
    }
    if (data.state === undefined) {
      const err2 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "state" },
        message: "must have required property '" + "state" + "'"
      };
      if (vErrors === null) {
        vErrors = [err2];
      } else {
        vErrors.push(err2);
      }
      errors++;
    }
    for (const key0 in data) {
      if (!(key0 === "capacityPoolId" || key0 === "snapshotId" || key0 === "state")) {
        const err3 = {
          instancePath,
          schemaPath: "#/additionalProperties",
          keyword: "additionalProperties",
          params: { additionalProperty: key0 },
          message: "must NOT have additional properties"
        };
        if (vErrors === null) {
          vErrors = [err3];
        } else {
          vErrors.push(err3);
        }
        errors++;
      }
    }
    if (data.capacityPoolId !== undefined) {
      let data0 = data.capacityPoolId;
      if (typeof data0 === "string") {
        if (!pattern5.test(data0)) {
          const err4 = {
            instancePath: instancePath + "/capacityPoolId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err4];
          } else {
            vErrors.push(err4);
          }
          errors++;
        }
      } else {
        const err5 = {
          instancePath: instancePath + "/capacityPoolId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err5];
        } else {
          vErrors.push(err5);
        }
        errors++;
      }
    }
    if (data.snapshotId !== undefined) {
      let data1 = data.snapshotId;
      if (typeof data1 === "string") {
        if (!pattern5.test(data1)) {
          const err6 = {
            instancePath: instancePath + "/snapshotId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err6];
          } else {
            vErrors.push(err6);
          }
          errors++;
        }
      } else {
        const err7 = {
          instancePath: instancePath + "/snapshotId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err7];
        } else {
          vErrors.push(err7);
        }
        errors++;
      }
    }
    if (data.state !== undefined) {
      let data2 = data.state;
      if (!(
        data2 === "fresh_known" ||
        data2 === "fresh_unknown" ||
        data2 === "stale_known" ||
        data2 === "stale_unknown"
      )) {
        const err8 = {
          instancePath: instancePath + "/state",
          schemaPath: "#/properties/state/enum",
          keyword: "enum",
          params: { allowedValues: schema102.properties.state.enum },
          message: "must be equal to one of the allowed values"
        };
        if (vErrors === null) {
          vErrors = [err8];
        } else {
          vErrors.push(err8);
        }
        errors++;
      }
    }
  } else {
    const err9 = {
      instancePath,
      schemaPath: "#/type",
      keyword: "type",
      params: { type: "object" },
      message: "must be object"
    };
    if (vErrors === null) {
      vErrors = [err9];
    } else {
      vErrors.push(err9);
    }
    errors++;
  }
  validate42.errors = vErrors;
  return errors === 0;
}
validate42.evaluated = { props: true, dynamicProps: false, dynamicItems: false };

function validate39(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}
) {
  let vErrors = null;
  let errors = 0;
  const evaluated0 = validate39.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = undefined;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = undefined;
  }
  const _errs2 = errors;
  let valid1 = true;
  const _errs3 = errors;
  if (data && typeof data == "object" && !Array.isArray(data)) {
    let missing0;
    if (data.actorRole === undefined && (missing0 = "actorRole")) {
      const err0 = {};
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    } else {
      if (data.actorRole !== undefined) {
        if ("supervisor" !== data.actorRole) {
          const err1 = {};
          if (vErrors === null) {
            vErrors = [err1];
          } else {
            vErrors.push(err1);
          }
          errors++;
        }
      }
    }
  }
  var _valid0 = _errs3 === errors;
  errors = _errs2;
  if (vErrors !== null) {
    if (_errs2) {
      vErrors.length = _errs2;
    } else {
      vErrors = null;
    }
  }
  let ifClause0;
  if (_valid0) {
    const _errs5 = errors;
    if (data && typeof data == "object" && !Array.isArray(data)) {
      if (data.acknowledgement !== undefined) {
        let data1 = data.acknowledgement;
        if (data1 && typeof data1 == "object" && !Array.isArray(data1)) {
          if (data1.state === undefined) {
            const err2 = {
              instancePath: instancePath + "/acknowledgement",
              schemaPath: "#/allOf/0/then/properties/acknowledgement/required",
              keyword: "required",
              params: { missingProperty: "state" },
              message: "must have required property '" + "state" + "'"
            };
            if (vErrors === null) {
              vErrors = [err2];
            } else {
              vErrors.push(err2);
            }
            errors++;
          }
          if (data1.state !== undefined) {
            if ("originator" !== data1.state) {
              const err3 = {
                instancePath: instancePath + "/acknowledgement/state",
                schemaPath: "#/allOf/0/then/properties/acknowledgement/properties/state/const",
                keyword: "const",
                params: { allowedValue: "originator" },
                message: "must be equal to constant"
              };
              if (vErrors === null) {
                vErrors = [err3];
              } else {
                vErrors.push(err3);
              }
              errors++;
            }
          }
        } else {
          const err4 = {
            instancePath: instancePath + "/acknowledgement",
            schemaPath: "#/allOf/0/then/properties/acknowledgement/type",
            keyword: "type",
            params: { type: "object" },
            message: "must be object"
          };
          if (vErrors === null) {
            vErrors = [err4];
          } else {
            vErrors.push(err4);
          }
          errors++;
        }
      }
    }
    var _valid0 = _errs5 === errors;
    valid1 = _valid0;
    if (valid1) {
      var props0 = {};
      props0.acknowledgement = true;
      props0.actorRole = true;
    }
    ifClause0 = "then";
  } else {
    const _errs9 = errors;
    if (data && typeof data == "object" && !Array.isArray(data)) {
      if (data.acknowledgement !== undefined) {
        let data3 = data.acknowledgement;
        if (data3 && typeof data3 == "object" && !Array.isArray(data3)) {
          if (data3.state === undefined) {
            const err5 = {
              instancePath: instancePath + "/acknowledgement",
              schemaPath: "#/allOf/0/else/properties/acknowledgement/required",
              keyword: "required",
              params: { missingProperty: "state" },
              message: "must have required property '" + "state" + "'"
            };
            if (vErrors === null) {
              vErrors = [err5];
            } else {
              vErrors.push(err5);
            }
            errors++;
          }
          if (data3.state !== undefined) {
            if ("acknowledged" !== data3.state) {
              const err6 = {
                instancePath: instancePath + "/acknowledgement/state",
                schemaPath: "#/allOf/0/else/properties/acknowledgement/properties/state/const",
                keyword: "const",
                params: { allowedValue: "acknowledged" },
                message: "must be equal to constant"
              };
              if (vErrors === null) {
                vErrors = [err6];
              } else {
                vErrors.push(err6);
              }
              errors++;
            }
          }
        } else {
          const err7 = {
            instancePath: instancePath + "/acknowledgement",
            schemaPath: "#/allOf/0/else/properties/acknowledgement/type",
            keyword: "type",
            params: { type: "object" },
            message: "must be object"
          };
          if (vErrors === null) {
            vErrors = [err7];
          } else {
            vErrors.push(err7);
          }
          errors++;
        }
      }
    }
    var _valid0 = _errs9 === errors;
    valid1 = _valid0;
    if (valid1) {
      if (props0 !== true) {
        props0 = props0 || {};
        props0.acknowledgement = true;
      }
    }
    ifClause0 = "else";
  }
  if (!valid1) {
    const err8 = {
      instancePath,
      schemaPath: "#/allOf/0/if",
      keyword: "if",
      params: { failingKeyword: ifClause0 },
      message: 'must match "' + ifClause0 + '" schema'
    };
    if (vErrors === null) {
      vErrors = [err8];
    } else {
      vErrors.push(err8);
    }
    errors++;
  }
  const _errs14 = errors;
  let valid7 = true;
  const _errs15 = errors;
  if (data && typeof data == "object" && !Array.isArray(data)) {
    let missing1;
    if (data.capacitySnapshots === undefined && (missing1 = "capacitySnapshots")) {
      const err9 = {};
      if (vErrors === null) {
        vErrors = [err9];
      } else {
        vErrors.push(err9);
      }
      errors++;
    } else {
      if (data.capacitySnapshots !== undefined) {
        let data5 = data.capacitySnapshots;
        const _errs16 = errors;
        if (errors === _errs16) {
          if (Array.isArray(data5)) {
            const _errs18 = errors;
            const len0 = data5.length;
            for (let i0 = 0; i0 < len0; i0++) {
              let data6 = data5[i0];
              const _errs19 = errors;
              if (errors === _errs19) {
                if (data6 && typeof data6 == "object" && !Array.isArray(data6)) {
                  let missing2;
                  if (data6.state === undefined && (missing2 = "state")) {
                    const err10 = {};
                    if (vErrors === null) {
                      vErrors = [err10];
                    } else {
                      vErrors.push(err10);
                    }
                    errors++;
                  } else {
                    if (data6.state !== undefined) {
                      let data7 = data6.state;
                      if (!(
                        data7 === "fresh_unknown" ||
                        data7 === "stale_known" ||
                        data7 === "stale_unknown"
                      )) {
                        const err11 = {};
                        if (vErrors === null) {
                          vErrors = [err11];
                        } else {
                          vErrors.push(err11);
                        }
                        errors++;
                      }
                    }
                  }
                } else {
                  const err12 = {};
                  if (vErrors === null) {
                    vErrors = [err12];
                  } else {
                    vErrors.push(err12);
                  }
                  errors++;
                }
              }
              var valid9 = _errs19 === errors;
              if (valid9) {
                break;
              }
            }
            if (!valid9) {
              const err13 = {};
              if (vErrors === null) {
                vErrors = [err13];
              } else {
                vErrors.push(err13);
              }
              errors++;
            } else {
              errors = _errs18;
              if (vErrors !== null) {
                if (_errs18) {
                  vErrors.length = _errs18;
                } else {
                  vErrors = null;
                }
              }
            }
          } else {
            const err14 = {};
            if (vErrors === null) {
              vErrors = [err14];
            } else {
              vErrors.push(err14);
            }
            errors++;
          }
        }
      }
    }
  }
  var _valid1 = _errs15 === errors;
  errors = _errs14;
  if (vErrors !== null) {
    if (_errs14) {
      vErrors.length = _errs14;
    } else {
      vErrors = null;
    }
  }
  if (_valid1) {
    const _errs22 = errors;
    if (data && typeof data == "object" && !Array.isArray(data)) {
      if (data.schedulingState !== undefined) {
        if ("constrained" !== data.schedulingState) {
          const err15 = {
            instancePath: instancePath + "/schedulingState",
            schemaPath: "#/allOf/1/then/properties/schedulingState/const",
            keyword: "const",
            params: { allowedValue: "constrained" },
            message: "must be equal to constant"
          };
          if (vErrors === null) {
            vErrors = [err15];
          } else {
            vErrors.push(err15);
          }
          errors++;
        }
      }
    }
    var _valid1 = _errs22 === errors;
    valid7 = _valid1;
    if (valid7) {
      var props1 = {};
      props1.schedulingState = true;
      props1.capacitySnapshots = true;
    }
  }
  if (!valid7) {
    const err16 = {
      instancePath,
      schemaPath: "#/allOf/1/if",
      keyword: "if",
      params: { failingKeyword: "then" },
      message: 'must match "then" schema'
    };
    if (vErrors === null) {
      vErrors = [err16];
    } else {
      vErrors.push(err16);
    }
    errors++;
  }
  if (props0 !== true && props1 !== undefined) {
    if (props1 === true) {
      props0 = true;
    } else {
      props0 = props0 || {};
      Object.assign(props0, props1);
    }
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.actorId === undefined) {
      const err17 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "actorId" },
        message: "must have required property '" + "actorId" + "'"
      };
      if (vErrors === null) {
        vErrors = [err17];
      } else {
        vErrors.push(err17);
      }
      errors++;
    }
    if (data.actorRole === undefined) {
      const err18 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "actorRole" },
        message: "must have required property '" + "actorRole" + "'"
      };
      if (vErrors === null) {
        vErrors = [err18];
      } else {
        vErrors.push(err18);
      }
      errors++;
    }
    if (data.capacitySnapshots === undefined) {
      const err19 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "capacitySnapshots" },
        message: "must have required property '" + "capacitySnapshots" + "'"
      };
      if (vErrors === null) {
        vErrors = [err19];
      } else {
        vErrors.push(err19);
      }
      errors++;
    }
    if (data.schedulingState === undefined) {
      const err20 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "schedulingState" },
        message: "must have required property '" + "schedulingState" + "'"
      };
      if (vErrors === null) {
        vErrors = [err20];
      } else {
        vErrors.push(err20);
      }
      errors++;
    }
    if (data.acknowledgement === undefined) {
      const err21 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "acknowledgement" },
        message: "must have required property '" + "acknowledgement" + "'"
      };
      if (vErrors === null) {
        vErrors = [err21];
      } else {
        vErrors.push(err21);
      }
      errors++;
    }
    if (data.consideredSnapshotIds === undefined) {
      const err22 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "consideredSnapshotIds" },
        message: "must have required property '" + "consideredSnapshotIds" + "'"
      };
      if (vErrors === null) {
        vErrors = [err22];
      } else {
        vErrors.push(err22);
      }
      errors++;
    }
    if (data.reasonCodes === undefined) {
      const err23 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "reasonCodes" },
        message: "must have required property '" + "reasonCodes" + "'"
      };
      if (vErrors === null) {
        vErrors = [err23];
      } else {
        vErrors.push(err23);
      }
      errors++;
    }
    if (data.adjustment === undefined) {
      const err24 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "adjustment" },
        message: "must have required property '" + "adjustment" + "'"
      };
      if (vErrors === null) {
        vErrors = [err24];
      } else {
        vErrors.push(err24);
      }
      errors++;
    }
    for (const key0 in data) {
      if (!(
        key0 === "acknowledgement" ||
        key0 === "actorId" ||
        key0 === "actorRole" ||
        key0 === "adjustment" ||
        key0 === "capacitySnapshots" ||
        key0 === "consideredSnapshotIds" ||
        key0 === "reasonCodes" ||
        key0 === "schedulingState"
      )) {
        const err25 = {
          instancePath,
          schemaPath: "#/additionalProperties",
          keyword: "additionalProperties",
          params: { additionalProperty: key0 },
          message: "must NOT have additional properties"
        };
        if (vErrors === null) {
          vErrors = [err25];
        } else {
          vErrors.push(err25);
        }
        errors++;
      }
    }
    if (data.acknowledgement !== undefined) {
      if (
        !validate40(data.acknowledgement, {
          instancePath: instancePath + "/acknowledgement",
          parentData: data,
          parentDataProperty: "acknowledgement",
          rootData,
          dynamicAnchors
        })
      ) {
        vErrors = vErrors === null ? validate40.errors : vErrors.concat(validate40.errors);
        errors = vErrors.length;
      }
    }
    if (data.actorId !== undefined) {
      let data10 = data.actorId;
      if (typeof data10 === "string") {
        if (!pattern5.test(data10)) {
          const err26 = {
            instancePath: instancePath + "/actorId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err26];
          } else {
            vErrors.push(err26);
          }
          errors++;
        }
      } else {
        const err27 = {
          instancePath: instancePath + "/actorId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err27];
        } else {
          vErrors.push(err27);
        }
        errors++;
      }
    }
    if (data.actorRole !== undefined) {
      let data11 = data.actorRole;
      if (!(data11 === "supervisor" || data11 === "worker")) {
        const err28 = {
          instancePath: instancePath + "/actorRole",
          schemaPath: "#/properties/actorRole/enum",
          keyword: "enum",
          params: { allowedValues: schema97.properties.actorRole.enum },
          message: "must be equal to one of the allowed values"
        };
        if (vErrors === null) {
          vErrors = [err28];
        } else {
          vErrors.push(err28);
        }
        errors++;
      }
    }
    if (data.adjustment !== undefined) {
      let data12 = data.adjustment;
      if (data12 && typeof data12 == "object" && !Array.isArray(data12)) {
        if (data12.taskRequests === undefined) {
          const err29 = {
            instancePath: instancePath + "/adjustment",
            schemaPath: "#/$defs/adjustment/required",
            keyword: "required",
            params: { missingProperty: "taskRequests" },
            message: "must have required property '" + "taskRequests" + "'"
          };
          if (vErrors === null) {
            vErrors = [err29];
          } else {
            vErrors.push(err29);
          }
          errors++;
        }
        if (data12.crossWorkerRequests === undefined) {
          const err30 = {
            instancePath: instancePath + "/adjustment",
            schemaPath: "#/$defs/adjustment/required",
            keyword: "required",
            params: { missingProperty: "crossWorkerRequests" },
            message: "must have required property '" + "crossWorkerRequests" + "'"
          };
          if (vErrors === null) {
            vErrors = [err30];
          } else {
            vErrors.push(err30);
          }
          errors++;
        }
        if (data12.concurrencyLimit === undefined) {
          const err31 = {
            instancePath: instancePath + "/adjustment",
            schemaPath: "#/$defs/adjustment/required",
            keyword: "required",
            params: { missingProperty: "concurrencyLimit" },
            message: "must have required property '" + "concurrencyLimit" + "'"
          };
          if (vErrors === null) {
            vErrors = [err31];
          } else {
            vErrors.push(err31);
          }
          errors++;
        }
        if (data12.checkpointHandoff === undefined) {
          const err32 = {
            instancePath: instancePath + "/adjustment",
            schemaPath: "#/$defs/adjustment/required",
            keyword: "required",
            params: { missingProperty: "checkpointHandoff" },
            message: "must have required property '" + "checkpointHandoff" + "'"
          };
          if (vErrors === null) {
            vErrors = [err32];
          } else {
            vErrors.push(err32);
          }
          errors++;
        }
        if (data12.verifierRecoveryReserve === undefined) {
          const err33 = {
            instancePath: instancePath + "/adjustment",
            schemaPath: "#/$defs/adjustment/required",
            keyword: "required",
            params: { missingProperty: "verifierRecoveryReserve" },
            message: "must have required property '" + "verifierRecoveryReserve" + "'"
          };
          if (vErrors === null) {
            vErrors = [err33];
          } else {
            vErrors.push(err33);
          }
          errors++;
        }
        if (data12.supervisorRequest === undefined) {
          const err34 = {
            instancePath: instancePath + "/adjustment",
            schemaPath: "#/$defs/adjustment/required",
            keyword: "required",
            params: { missingProperty: "supervisorRequest" },
            message: "must have required property '" + "supervisorRequest" + "'"
          };
          if (vErrors === null) {
            vErrors = [err34];
          } else {
            vErrors.push(err34);
          }
          errors++;
        }
        if (data12.authorityExpansion === undefined) {
          const err35 = {
            instancePath: instancePath + "/adjustment",
            schemaPath: "#/$defs/adjustment/required",
            keyword: "required",
            params: { missingProperty: "authorityExpansion" },
            message: "must have required property '" + "authorityExpansion" + "'"
          };
          if (vErrors === null) {
            vErrors = [err35];
          } else {
            vErrors.push(err35);
          }
          errors++;
        }
        for (const key1 in data12) {
          if (!(
            key1 === "authorityExpansion" ||
            key1 === "checkpointHandoff" ||
            key1 === "concurrencyLimit" ||
            key1 === "crossWorkerRequests" ||
            key1 === "supervisorRequest" ||
            key1 === "taskRequests" ||
            key1 === "verifierRecoveryReserve"
          )) {
            const err36 = {
              instancePath: instancePath + "/adjustment",
              schemaPath: "#/$defs/adjustment/additionalProperties",
              keyword: "additionalProperties",
              params: { additionalProperty: key1 },
              message: "must NOT have additional properties"
            };
            if (vErrors === null) {
              vErrors = [err36];
            } else {
              vErrors.push(err36);
            }
            errors++;
          }
        }
        if (data12.authorityExpansion !== undefined) {
          if (false !== data12.authorityExpansion) {
            const err37 = {
              instancePath: instancePath + "/adjustment/authorityExpansion",
              schemaPath: "#/$defs/adjustment/properties/authorityExpansion/const",
              keyword: "const",
              params: { allowedValue: false },
              message: "must be equal to constant"
            };
            if (vErrors === null) {
              vErrors = [err37];
            } else {
              vErrors.push(err37);
            }
            errors++;
          }
        }
        if (data12.checkpointHandoff !== undefined) {
          let data14 = data12.checkpointHandoff;
          if (!(data14 === "normal" || data14 === "checkpoint_soon" || data14 === "handoff_now")) {
            const err38 = {
              instancePath: instancePath + "/adjustment/checkpointHandoff",
              schemaPath: "#/$defs/adjustment/properties/checkpointHandoff/enum",
              keyword: "enum",
              params: { allowedValues: schema101.properties.checkpointHandoff.enum },
              message: "must be equal to one of the allowed values"
            };
            if (vErrors === null) {
              vErrors = [err38];
            } else {
              vErrors.push(err38);
            }
            errors++;
          }
        }
        if (data12.concurrencyLimit !== undefined) {
          let data15 = data12.concurrencyLimit;
          if (!(typeof data15 == "number" && !(data15 % 1) && !isNaN(data15) && isFinite(data15))) {
            const err39 = {
              instancePath: instancePath + "/adjustment/concurrencyLimit",
              schemaPath: "#/$defs/adjustment/properties/concurrencyLimit/type",
              keyword: "type",
              params: { type: "integer" },
              message: "must be integer"
            };
            if (vErrors === null) {
              vErrors = [err39];
            } else {
              vErrors.push(err39);
            }
            errors++;
          }
          if (typeof data15 == "number" && isFinite(data15)) {
            if (data15 < 0 || isNaN(data15)) {
              const err40 = {
                instancePath: instancePath + "/adjustment/concurrencyLimit",
                schemaPath: "#/$defs/adjustment/properties/concurrencyLimit/minimum",
                keyword: "minimum",
                params: { comparison: ">=", limit: 0 },
                message: "must be >= 0"
              };
              if (vErrors === null) {
                vErrors = [err40];
              } else {
                vErrors.push(err40);
              }
              errors++;
            }
          }
        }
        if (data12.crossWorkerRequests !== undefined) {
          let data16 = data12.crossWorkerRequests;
          if (!(data16 === "normal" || data16 === "coalesce" || data16 === "checkpoint_only")) {
            const err41 = {
              instancePath: instancePath + "/adjustment/crossWorkerRequests",
              schemaPath: "#/$defs/adjustment/properties/crossWorkerRequests/enum",
              keyword: "enum",
              params: { allowedValues: schema101.properties.crossWorkerRequests.enum },
              message: "must be equal to one of the allowed values"
            };
            if (vErrors === null) {
              vErrors = [err41];
            } else {
              vErrors.push(err41);
            }
            errors++;
          }
        }
        if (data12.supervisorRequest !== undefined) {
          let data17 = data12.supervisorRequest;
          if (!(data17 === "none" || data17 === "reassign" || data17 === "spawn")) {
            const err42 = {
              instancePath: instancePath + "/adjustment/supervisorRequest",
              schemaPath: "#/$defs/adjustment/properties/supervisorRequest/enum",
              keyword: "enum",
              params: { allowedValues: schema101.properties.supervisorRequest.enum },
              message: "must be equal to one of the allowed values"
            };
            if (vErrors === null) {
              vErrors = [err42];
            } else {
              vErrors.push(err42);
            }
            errors++;
          }
        }
        if (data12.taskRequests !== undefined) {
          let data18 = data12.taskRequests;
          if (!(data18 === "proceed" || data18 === "reduce" || data18 === "pause")) {
            const err43 = {
              instancePath: instancePath + "/adjustment/taskRequests",
              schemaPath: "#/$defs/adjustment/properties/taskRequests/enum",
              keyword: "enum",
              params: { allowedValues: schema101.properties.taskRequests.enum },
              message: "must be equal to one of the allowed values"
            };
            if (vErrors === null) {
              vErrors = [err43];
            } else {
              vErrors.push(err43);
            }
            errors++;
          }
        }
        if (data12.verifierRecoveryReserve !== undefined) {
          let data19 = data12.verifierRecoveryReserve;
          if (!(
            data19 === "preserve" ||
            data19 === "increase" ||
            data19 === "stop_without_reserve"
          )) {
            const err44 = {
              instancePath: instancePath + "/adjustment/verifierRecoveryReserve",
              schemaPath: "#/$defs/adjustment/properties/verifierRecoveryReserve/enum",
              keyword: "enum",
              params: { allowedValues: schema101.properties.verifierRecoveryReserve.enum },
              message: "must be equal to one of the allowed values"
            };
            if (vErrors === null) {
              vErrors = [err44];
            } else {
              vErrors.push(err44);
            }
            errors++;
          }
        }
      } else {
        const err45 = {
          instancePath: instancePath + "/adjustment",
          schemaPath: "#/$defs/adjustment/type",
          keyword: "type",
          params: { type: "object" },
          message: "must be object"
        };
        if (vErrors === null) {
          vErrors = [err45];
        } else {
          vErrors.push(err45);
        }
        errors++;
      }
    }
    if (data.capacitySnapshots !== undefined) {
      let data20 = data.capacitySnapshots;
      if (Array.isArray(data20)) {
        if (data20.length < 1) {
          const err46 = {
            instancePath: instancePath + "/capacitySnapshots",
            schemaPath: "#/properties/capacitySnapshots/minItems",
            keyword: "minItems",
            params: { limit: 1 },
            message: "must NOT have fewer than 1 items"
          };
          if (vErrors === null) {
            vErrors = [err46];
          } else {
            vErrors.push(err46);
          }
          errors++;
        }
        const len1 = data20.length;
        for (let i1 = 0; i1 < len1; i1++) {
          if (
            !validate42(data20[i1], {
              instancePath: instancePath + "/capacitySnapshots/" + i1,
              parentData: data20,
              parentDataProperty: i1,
              rootData,
              dynamicAnchors
            })
          ) {
            vErrors = vErrors === null ? validate42.errors : vErrors.concat(validate42.errors);
            errors = vErrors.length;
          }
        }
        let i2 = data20.length;
        let j0;
        if (i2 > 1) {
          outer0: for (; i2--;) {
            for (j0 = i2; j0--;) {
              if (func0(data20[i2], data20[j0])) {
                const err47 = {
                  instancePath: instancePath + "/capacitySnapshots",
                  schemaPath: "#/properties/capacitySnapshots/uniqueItems",
                  keyword: "uniqueItems",
                  params: { i: i2, j: j0 },
                  message:
                    "must NOT have duplicate items (items ## " +
                    j0 +
                    " and " +
                    i2 +
                    " are identical)"
                };
                if (vErrors === null) {
                  vErrors = [err47];
                } else {
                  vErrors.push(err47);
                }
                errors++;
                break outer0;
              }
            }
          }
        }
        if (!func13(data20, [["snapshotId"], ["capacityPoolId"]])) {
          const err48 = {
            instancePath: instancePath + "/capacitySnapshots",
            schemaPath: "#/properties/capacitySnapshots/uniqueItemProperties",
            keyword: "uniqueItemProperties",
            params: {},
            message: 'must pass "uniqueItemProperties" keyword validation'
          };
          if (vErrors === null) {
            vErrors = [err48];
          } else {
            vErrors.push(err48);
          }
          errors++;
        }
      } else {
        const err49 = {
          instancePath: instancePath + "/capacitySnapshots",
          schemaPath: "#/properties/capacitySnapshots/type",
          keyword: "type",
          params: { type: "array" },
          message: "must be array"
        };
        if (vErrors === null) {
          vErrors = [err49];
        } else {
          vErrors.push(err49);
        }
        errors++;
      }
    }
    if (data.consideredSnapshotIds !== undefined) {
      let data22 = data.consideredSnapshotIds;
      if (Array.isArray(data22)) {
        if (data22.length < 2) {
          const err50 = {
            instancePath: instancePath + "/consideredSnapshotIds",
            schemaPath: "#/properties/consideredSnapshotIds/minItems",
            keyword: "minItems",
            params: { limit: 2 },
            message: "must NOT have fewer than 2 items"
          };
          if (vErrors === null) {
            vErrors = [err50];
          } else {
            vErrors.push(err50);
          }
          errors++;
        }
        const len2 = data22.length;
        for (let i3 = 0; i3 < len2; i3++) {
          let data23 = data22[i3];
          if (typeof data23 === "string") {
            if (!pattern5.test(data23)) {
              const err51 = {
                instancePath: instancePath + "/consideredSnapshotIds/" + i3,
                schemaPath: "#/$defs/stableId/pattern",
                keyword: "pattern",
                params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
                message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
              };
              if (vErrors === null) {
                vErrors = [err51];
              } else {
                vErrors.push(err51);
              }
              errors++;
            }
          } else {
            const err52 = {
              instancePath: instancePath + "/consideredSnapshotIds/" + i3,
              schemaPath: "#/$defs/stableId/type",
              keyword: "type",
              params: { type: "string" },
              message: "must be string"
            };
            if (vErrors === null) {
              vErrors = [err52];
            } else {
              vErrors.push(err52);
            }
            errors++;
          }
        }
        let i4 = data22.length;
        let j1;
        if (i4 > 1) {
          outer1: for (; i4--;) {
            for (j1 = i4; j1--;) {
              if (func0(data22[i4], data22[j1])) {
                const err53 = {
                  instancePath: instancePath + "/consideredSnapshotIds",
                  schemaPath: "#/properties/consideredSnapshotIds/uniqueItems",
                  keyword: "uniqueItems",
                  params: { i: i4, j: j1 },
                  message:
                    "must NOT have duplicate items (items ## " +
                    j1 +
                    " and " +
                    i4 +
                    " are identical)"
                };
                if (vErrors === null) {
                  vErrors = [err53];
                } else {
                  vErrors.push(err53);
                }
                errors++;
                break outer1;
              }
            }
          }
        }
      } else {
        const err54 = {
          instancePath: instancePath + "/consideredSnapshotIds",
          schemaPath: "#/properties/consideredSnapshotIds/type",
          keyword: "type",
          params: { type: "array" },
          message: "must be array"
        };
        if (vErrors === null) {
          vErrors = [err54];
        } else {
          vErrors.push(err54);
        }
        errors++;
      }
    }
    if (data.reasonCodes !== undefined) {
      let data24 = data.reasonCodes;
      if (Array.isArray(data24)) {
        if (data24.length < 1) {
          const err55 = {
            instancePath: instancePath + "/reasonCodes",
            schemaPath: "#/properties/reasonCodes/minItems",
            keyword: "minItems",
            params: { limit: 1 },
            message: "must NOT have fewer than 1 items"
          };
          if (vErrors === null) {
            vErrors = [err55];
          } else {
            vErrors.push(err55);
          }
          errors++;
        }
        const len3 = data24.length;
        for (let i5 = 0; i5 < len3; i5++) {
          let data25 = data24[i5];
          if (!(
            data25 === "self_capacity_sufficient" ||
            data25 === "self_capacity_unknown" ||
            data25 === "self_capacity_stale" ||
            data25 === "coworker_capacity_unknown" ||
            data25 === "coworker_capacity_stale" ||
            data25 === "shared_pool_low" ||
            data25 === "context_pressure" ||
            data25 === "rate_limited" ||
            data25 === "repeated_tool_errors" ||
            data25 === "compaction_handoff_needed" ||
            data25 === "queue_backlog" ||
            data25 === "review_backlog" ||
            data25 === "verifier_reserve" ||
            data25 === "recovery_reserve"
          )) {
            const err56 = {
              instancePath: instancePath + "/reasonCodes/" + i5,
              schemaPath: "#/properties/reasonCodes/items/enum",
              keyword: "enum",
              params: { allowedValues: schema97.properties.reasonCodes.items.enum },
              message: "must be equal to one of the allowed values"
            };
            if (vErrors === null) {
              vErrors = [err56];
            } else {
              vErrors.push(err56);
            }
            errors++;
          }
        }
        let i6 = data24.length;
        let j2;
        if (i6 > 1) {
          outer2: for (; i6--;) {
            for (j2 = i6; j2--;) {
              if (func0(data24[i6], data24[j2])) {
                const err57 = {
                  instancePath: instancePath + "/reasonCodes",
                  schemaPath: "#/properties/reasonCodes/uniqueItems",
                  keyword: "uniqueItems",
                  params: { i: i6, j: j2 },
                  message:
                    "must NOT have duplicate items (items ## " +
                    j2 +
                    " and " +
                    i6 +
                    " are identical)"
                };
                if (vErrors === null) {
                  vErrors = [err57];
                } else {
                  vErrors.push(err57);
                }
                errors++;
                break outer2;
              }
            }
          }
        }
      } else {
        const err58 = {
          instancePath: instancePath + "/reasonCodes",
          schemaPath: "#/properties/reasonCodes/type",
          keyword: "type",
          params: { type: "array" },
          message: "must be array"
        };
        if (vErrors === null) {
          vErrors = [err58];
        } else {
          vErrors.push(err58);
        }
        errors++;
      }
    }
    if (data.schedulingState !== undefined) {
      let data26 = data.schedulingState;
      if (!(data26 === "available" || data26 === "constrained")) {
        const err59 = {
          instancePath: instancePath + "/schedulingState",
          schemaPath: "#/properties/schedulingState/enum",
          keyword: "enum",
          params: { allowedValues: schema97.properties.schedulingState.enum },
          message: "must be equal to one of the allowed values"
        };
        if (vErrors === null) {
          vErrors = [err59];
        } else {
          vErrors.push(err59);
        }
        errors++;
      }
    }
  } else {
    const err60 = {
      instancePath,
      schemaPath: "#/type",
      keyword: "type",
      params: { type: "object" },
      message: "must be object"
    };
    if (vErrors === null) {
      vErrors = [err60];
    } else {
      vErrors.push(err60);
    }
    errors++;
  }
  validate39.errors = vErrors;
  return errors === 0;
}
validate39.evaluated = { props: true, dynamicProps: false, dynamicItems: false };

const schema107 = {
  additionalProperties: false,
  properties: {
    actorIds: {
      items: { $ref: "#/$defs/stableId" },
      minItems: 1,
      type: "array",
      uniqueItems: true
    },
    capacityPoolId: { $ref: "#/$defs/stableId" },
    reservePolicy: { const: "verifier_and_recovery_protected" },
    snapshotIds: {
      items: { $ref: "#/$defs/stableId" },
      minItems: 1,
      type: "array",
      uniqueItems: true
    },
    state: { enum: ["available", "constrained", "unknown"] }
  },
  required: ["capacityPoolId", "snapshotIds", "actorIds", "state", "reservePolicy"],
  type: "object"
};

function validate45(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}
) {
  let vErrors = null;
  let errors = 0;
  const evaluated0 = validate45.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = undefined;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = undefined;
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.capacityPoolId === undefined) {
      const err0 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "capacityPoolId" },
        message: "must have required property '" + "capacityPoolId" + "'"
      };
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    }
    if (data.snapshotIds === undefined) {
      const err1 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "snapshotIds" },
        message: "must have required property '" + "snapshotIds" + "'"
      };
      if (vErrors === null) {
        vErrors = [err1];
      } else {
        vErrors.push(err1);
      }
      errors++;
    }
    if (data.actorIds === undefined) {
      const err2 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "actorIds" },
        message: "must have required property '" + "actorIds" + "'"
      };
      if (vErrors === null) {
        vErrors = [err2];
      } else {
        vErrors.push(err2);
      }
      errors++;
    }
    if (data.state === undefined) {
      const err3 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "state" },
        message: "must have required property '" + "state" + "'"
      };
      if (vErrors === null) {
        vErrors = [err3];
      } else {
        vErrors.push(err3);
      }
      errors++;
    }
    if (data.reservePolicy === undefined) {
      const err4 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "reservePolicy" },
        message: "must have required property '" + "reservePolicy" + "'"
      };
      if (vErrors === null) {
        vErrors = [err4];
      } else {
        vErrors.push(err4);
      }
      errors++;
    }
    for (const key0 in data) {
      if (!(
        key0 === "actorIds" ||
        key0 === "capacityPoolId" ||
        key0 === "reservePolicy" ||
        key0 === "snapshotIds" ||
        key0 === "state"
      )) {
        const err5 = {
          instancePath,
          schemaPath: "#/additionalProperties",
          keyword: "additionalProperties",
          params: { additionalProperty: key0 },
          message: "must NOT have additional properties"
        };
        if (vErrors === null) {
          vErrors = [err5];
        } else {
          vErrors.push(err5);
        }
        errors++;
      }
    }
    if (data.actorIds !== undefined) {
      let data0 = data.actorIds;
      if (Array.isArray(data0)) {
        if (data0.length < 1) {
          const err6 = {
            instancePath: instancePath + "/actorIds",
            schemaPath: "#/properties/actorIds/minItems",
            keyword: "minItems",
            params: { limit: 1 },
            message: "must NOT have fewer than 1 items"
          };
          if (vErrors === null) {
            vErrors = [err6];
          } else {
            vErrors.push(err6);
          }
          errors++;
        }
        const len0 = data0.length;
        for (let i0 = 0; i0 < len0; i0++) {
          let data1 = data0[i0];
          if (typeof data1 === "string") {
            if (!pattern5.test(data1)) {
              const err7 = {
                instancePath: instancePath + "/actorIds/" + i0,
                schemaPath: "#/$defs/stableId/pattern",
                keyword: "pattern",
                params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
                message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
              };
              if (vErrors === null) {
                vErrors = [err7];
              } else {
                vErrors.push(err7);
              }
              errors++;
            }
          } else {
            const err8 = {
              instancePath: instancePath + "/actorIds/" + i0,
              schemaPath: "#/$defs/stableId/type",
              keyword: "type",
              params: { type: "string" },
              message: "must be string"
            };
            if (vErrors === null) {
              vErrors = [err8];
            } else {
              vErrors.push(err8);
            }
            errors++;
          }
        }
        let i1 = data0.length;
        let j0;
        if (i1 > 1) {
          outer0: for (; i1--;) {
            for (j0 = i1; j0--;) {
              if (func0(data0[i1], data0[j0])) {
                const err9 = {
                  instancePath: instancePath + "/actorIds",
                  schemaPath: "#/properties/actorIds/uniqueItems",
                  keyword: "uniqueItems",
                  params: { i: i1, j: j0 },
                  message:
                    "must NOT have duplicate items (items ## " +
                    j0 +
                    " and " +
                    i1 +
                    " are identical)"
                };
                if (vErrors === null) {
                  vErrors = [err9];
                } else {
                  vErrors.push(err9);
                }
                errors++;
                break outer0;
              }
            }
          }
        }
      } else {
        const err10 = {
          instancePath: instancePath + "/actorIds",
          schemaPath: "#/properties/actorIds/type",
          keyword: "type",
          params: { type: "array" },
          message: "must be array"
        };
        if (vErrors === null) {
          vErrors = [err10];
        } else {
          vErrors.push(err10);
        }
        errors++;
      }
    }
    if (data.capacityPoolId !== undefined) {
      let data2 = data.capacityPoolId;
      if (typeof data2 === "string") {
        if (!pattern5.test(data2)) {
          const err11 = {
            instancePath: instancePath + "/capacityPoolId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err11];
          } else {
            vErrors.push(err11);
          }
          errors++;
        }
      } else {
        const err12 = {
          instancePath: instancePath + "/capacityPoolId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err12];
        } else {
          vErrors.push(err12);
        }
        errors++;
      }
    }
    if (data.reservePolicy !== undefined) {
      if ("verifier_and_recovery_protected" !== data.reservePolicy) {
        const err13 = {
          instancePath: instancePath + "/reservePolicy",
          schemaPath: "#/properties/reservePolicy/const",
          keyword: "const",
          params: { allowedValue: "verifier_and_recovery_protected" },
          message: "must be equal to constant"
        };
        if (vErrors === null) {
          vErrors = [err13];
        } else {
          vErrors.push(err13);
        }
        errors++;
      }
    }
    if (data.snapshotIds !== undefined) {
      let data4 = data.snapshotIds;
      if (Array.isArray(data4)) {
        if (data4.length < 1) {
          const err14 = {
            instancePath: instancePath + "/snapshotIds",
            schemaPath: "#/properties/snapshotIds/minItems",
            keyword: "minItems",
            params: { limit: 1 },
            message: "must NOT have fewer than 1 items"
          };
          if (vErrors === null) {
            vErrors = [err14];
          } else {
            vErrors.push(err14);
          }
          errors++;
        }
        const len1 = data4.length;
        for (let i2 = 0; i2 < len1; i2++) {
          let data5 = data4[i2];
          if (typeof data5 === "string") {
            if (!pattern5.test(data5)) {
              const err15 = {
                instancePath: instancePath + "/snapshotIds/" + i2,
                schemaPath: "#/$defs/stableId/pattern",
                keyword: "pattern",
                params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
                message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
              };
              if (vErrors === null) {
                vErrors = [err15];
              } else {
                vErrors.push(err15);
              }
              errors++;
            }
          } else {
            const err16 = {
              instancePath: instancePath + "/snapshotIds/" + i2,
              schemaPath: "#/$defs/stableId/type",
              keyword: "type",
              params: { type: "string" },
              message: "must be string"
            };
            if (vErrors === null) {
              vErrors = [err16];
            } else {
              vErrors.push(err16);
            }
            errors++;
          }
        }
        let i3 = data4.length;
        let j1;
        if (i3 > 1) {
          outer1: for (; i3--;) {
            for (j1 = i3; j1--;) {
              if (func0(data4[i3], data4[j1])) {
                const err17 = {
                  instancePath: instancePath + "/snapshotIds",
                  schemaPath: "#/properties/snapshotIds/uniqueItems",
                  keyword: "uniqueItems",
                  params: { i: i3, j: j1 },
                  message:
                    "must NOT have duplicate items (items ## " +
                    j1 +
                    " and " +
                    i3 +
                    " are identical)"
                };
                if (vErrors === null) {
                  vErrors = [err17];
                } else {
                  vErrors.push(err17);
                }
                errors++;
                break outer1;
              }
            }
          }
        }
      } else {
        const err18 = {
          instancePath: instancePath + "/snapshotIds",
          schemaPath: "#/properties/snapshotIds/type",
          keyword: "type",
          params: { type: "array" },
          message: "must be array"
        };
        if (vErrors === null) {
          vErrors = [err18];
        } else {
          vErrors.push(err18);
        }
        errors++;
      }
    }
    if (data.state !== undefined) {
      let data6 = data.state;
      if (!(data6 === "available" || data6 === "constrained" || data6 === "unknown")) {
        const err19 = {
          instancePath: instancePath + "/state",
          schemaPath: "#/properties/state/enum",
          keyword: "enum",
          params: { allowedValues: schema107.properties.state.enum },
          message: "must be equal to one of the allowed values"
        };
        if (vErrors === null) {
          vErrors = [err19];
        } else {
          vErrors.push(err19);
        }
        errors++;
      }
    }
  } else {
    const err20 = {
      instancePath,
      schemaPath: "#/type",
      keyword: "type",
      params: { type: "object" },
      message: "must be object"
    };
    if (vErrors === null) {
      vErrors = [err20];
    } else {
      vErrors.push(err20);
    }
    errors++;
  }
  validate45.errors = vErrors;
  return errors === 0;
}
validate45.evaluated = { props: true, dynamicProps: false, dynamicItems: false };

function validate38(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}
) {
  /*# sourceURL="https://schemas.santyr.dev/super-agent/team-capacity/v1" */ let vErrors = null;
  let errors = 0;
  const evaluated0 = validate38.evaluated;
  if (evaluated0.dynamicProps) {
    evaluated0.props = undefined;
  }
  if (evaluated0.dynamicItems) {
    evaluated0.items = undefined;
  }
  const _errs2 = errors;
  let valid1 = true;
  const _errs3 = errors;
  if (data && typeof data == "object" && !Array.isArray(data)) {
    let missing0;
    if (data.capacityPools === undefined && (missing0 = "capacityPools")) {
      const err0 = {};
      if (vErrors === null) {
        vErrors = [err0];
      } else {
        vErrors.push(err0);
      }
      errors++;
    } else {
      if (data.capacityPools !== undefined) {
        let data0 = data.capacityPools;
        const _errs4 = errors;
        if (errors === _errs4) {
          if (Array.isArray(data0)) {
            const _errs6 = errors;
            const len0 = data0.length;
            for (let i0 = 0; i0 < len0; i0++) {
              let data1 = data0[i0];
              const _errs7 = errors;
              if (errors === _errs7) {
                if (data1 && typeof data1 == "object" && !Array.isArray(data1)) {
                  let missing1;
                  if (data1.state === undefined && (missing1 = "state")) {
                    const err1 = {};
                    if (vErrors === null) {
                      vErrors = [err1];
                    } else {
                      vErrors.push(err1);
                    }
                    errors++;
                  } else {
                    if (data1.state !== undefined) {
                      let data2 = data1.state;
                      if (!(data2 === "constrained" || data2 === "unknown")) {
                        const err2 = {};
                        if (vErrors === null) {
                          vErrors = [err2];
                        } else {
                          vErrors.push(err2);
                        }
                        errors++;
                      }
                    }
                  }
                } else {
                  const err3 = {};
                  if (vErrors === null) {
                    vErrors = [err3];
                  } else {
                    vErrors.push(err3);
                  }
                  errors++;
                }
              }
              var valid3 = _errs7 === errors;
              if (valid3) {
                break;
              }
            }
            if (!valid3) {
              const err4 = {};
              if (vErrors === null) {
                vErrors = [err4];
              } else {
                vErrors.push(err4);
              }
              errors++;
            } else {
              errors = _errs6;
              if (vErrors !== null) {
                if (_errs6) {
                  vErrors.length = _errs6;
                } else {
                  vErrors = null;
                }
              }
            }
          } else {
            const err5 = {};
            if (vErrors === null) {
              vErrors = [err5];
            } else {
              vErrors.push(err5);
            }
            errors++;
          }
        }
      }
    }
  }
  var _valid0 = _errs3 === errors;
  errors = _errs2;
  if (vErrors !== null) {
    if (_errs2) {
      vErrors.length = _errs2;
    } else {
      vErrors = null;
    }
  }
  if (_valid0) {
    const _errs10 = errors;
    if (data && typeof data == "object" && !Array.isArray(data)) {
      if (data.activeActors !== undefined) {
        let data3 = data.activeActors;
        if (Array.isArray(data3)) {
          const len1 = data3.length;
          for (let i1 = 0; i1 < len1; i1++) {
            let data4 = data3[i1];
            if (data4 && typeof data4 == "object" && !Array.isArray(data4)) {
              if (data4.schedulingState === undefined) {
                const err6 = {
                  instancePath: instancePath + "/activeActors/" + i1,
                  schemaPath: "#/allOf/0/then/properties/activeActors/items/required",
                  keyword: "required",
                  params: { missingProperty: "schedulingState" },
                  message: "must have required property '" + "schedulingState" + "'"
                };
                if (vErrors === null) {
                  vErrors = [err6];
                } else {
                  vErrors.push(err6);
                }
                errors++;
              }
              if (data4.schedulingState !== undefined) {
                if ("constrained" !== data4.schedulingState) {
                  const err7 = {
                    instancePath: instancePath + "/activeActors/" + i1 + "/schedulingState",
                    schemaPath:
                      "#/allOf/0/then/properties/activeActors/items/properties/schedulingState/const",
                    keyword: "const",
                    params: { allowedValue: "constrained" },
                    message: "must be equal to constant"
                  };
                  if (vErrors === null) {
                    vErrors = [err7];
                  } else {
                    vErrors.push(err7);
                  }
                  errors++;
                }
              }
            } else {
              const err8 = {
                instancePath: instancePath + "/activeActors/" + i1,
                schemaPath: "#/allOf/0/then/properties/activeActors/items/type",
                keyword: "type",
                params: { type: "object" },
                message: "must be object"
              };
              if (vErrors === null) {
                vErrors = [err8];
              } else {
                vErrors.push(err8);
              }
              errors++;
            }
          }
        } else {
          const err9 = {
            instancePath: instancePath + "/activeActors",
            schemaPath: "#/allOf/0/then/properties/activeActors/type",
            keyword: "type",
            params: { type: "array" },
            message: "must be array"
          };
          if (vErrors === null) {
            vErrors = [err9];
          } else {
            vErrors.push(err9);
          }
          errors++;
        }
      }
    }
    var _valid0 = _errs10 === errors;
    valid1 = _valid0;
    if (valid1) {
      var props0 = {};
      props0.activeActors = true;
      props0.capacityPools = true;
    }
  }
  if (!valid1) {
    const err10 = {
      instancePath,
      schemaPath: "#/allOf/0/if",
      keyword: "if",
      params: { failingKeyword: "then" },
      message: 'must match "then" schema'
    };
    if (vErrors === null) {
      vErrors = [err10];
    } else {
      vErrors.push(err10);
    }
    errors++;
  }
  if (data && typeof data == "object" && !Array.isArray(data)) {
    if (data.viewId === undefined) {
      const err11 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "viewId" },
        message: "must have required property '" + "viewId" + "'"
      };
      if (vErrors === null) {
        vErrors = [err11];
      } else {
        vErrors.push(err11);
      }
      errors++;
    }
    if (data.supervisorActorId === undefined) {
      const err12 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "supervisorActorId" },
        message: "must have required property '" + "supervisorActorId" + "'"
      };
      if (vErrors === null) {
        vErrors = [err12];
      } else {
        vErrors.push(err12);
      }
      errors++;
    }
    if (data.activeActors === undefined) {
      const err13 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "activeActors" },
        message: "must have required property '" + "activeActors" + "'"
      };
      if (vErrors === null) {
        vErrors = [err13];
      } else {
        vErrors.push(err13);
      }
      errors++;
    }
    if (data.capacityPools === undefined) {
      const err14 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "capacityPools" },
        message: "must have required property '" + "capacityPools" + "'"
      };
      if (vErrors === null) {
        vErrors = [err14];
      } else {
        vErrors.push(err14);
      }
      errors++;
    }
    if (data.durability === undefined) {
      const err15 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "durability" },
        message: "must have required property '" + "durability" + "'"
      };
      if (vErrors === null) {
        vErrors = [err15];
      } else {
        vErrors.push(err15);
      }
      errors++;
    }
    if (data.builtAt === undefined) {
      const err16 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "builtAt" },
        message: "must have required property '" + "builtAt" + "'"
      };
      if (vErrors === null) {
        vErrors = [err16];
      } else {
        vErrors.push(err16);
      }
      errors++;
    }
    if (data.expiresAt === undefined) {
      const err17 = {
        instancePath,
        schemaPath: "#/required",
        keyword: "required",
        params: { missingProperty: "expiresAt" },
        message: "must have required property '" + "expiresAt" + "'"
      };
      if (vErrors === null) {
        vErrors = [err17];
      } else {
        vErrors.push(err17);
      }
      errors++;
    }
    for (const key0 in data) {
      if (!(
        key0 === "activeActors" ||
        key0 === "builtAt" ||
        key0 === "capacityPools" ||
        key0 === "durability" ||
        key0 === "expiresAt" ||
        key0 === "supervisorActorId" ||
        key0 === "viewId"
      )) {
        const err18 = {
          instancePath,
          schemaPath: "#/additionalProperties",
          keyword: "additionalProperties",
          params: { additionalProperty: key0 },
          message: "must NOT have additional properties"
        };
        if (vErrors === null) {
          vErrors = [err18];
        } else {
          vErrors.push(err18);
        }
        errors++;
      }
    }
    if (data.activeActors !== undefined) {
      let data6 = data.activeActors;
      if (Array.isArray(data6)) {
        if (data6.length < 2) {
          const err19 = {
            instancePath: instancePath + "/activeActors",
            schemaPath: "#/properties/activeActors/minItems",
            keyword: "minItems",
            params: { limit: 2 },
            message: "must NOT have fewer than 2 items"
          };
          if (vErrors === null) {
            vErrors = [err19];
          } else {
            vErrors.push(err19);
          }
          errors++;
        }
        const len2 = data6.length;
        for (let i2 = 0; i2 < len2; i2++) {
          if (
            !validate39(data6[i2], {
              instancePath: instancePath + "/activeActors/" + i2,
              parentData: data6,
              parentDataProperty: i2,
              rootData,
              dynamicAnchors
            })
          ) {
            vErrors = vErrors === null ? validate39.errors : vErrors.concat(validate39.errors);
            errors = vErrors.length;
          }
        }
        const _errs20 = errors;
        const len3 = data6.length;
        let valid12 = false;
        let count0 = 0;
        for (let i3 = 0; i3 < len3; i3++) {
          let data8 = data6[i3];
          const _errs21 = errors;
          if (data8 && typeof data8 == "object" && !Array.isArray(data8)) {
            if (data8.actorRole === undefined) {
              const err20 = {
                instancePath: instancePath + "/activeActors/" + i3,
                schemaPath: "#/properties/activeActors/contains/required",
                keyword: "required",
                params: { missingProperty: "actorRole" },
                message: "must have required property '" + "actorRole" + "'"
              };
              if (vErrors === null) {
                vErrors = [err20];
              } else {
                vErrors.push(err20);
              }
              errors++;
            }
            if (data8.actorRole !== undefined) {
              if ("supervisor" !== data8.actorRole) {
                const err21 = {
                  instancePath: instancePath + "/activeActors/" + i3 + "/actorRole",
                  schemaPath: "#/properties/activeActors/contains/properties/actorRole/const",
                  keyword: "const",
                  params: { allowedValue: "supervisor" },
                  message: "must be equal to constant"
                };
                if (vErrors === null) {
                  vErrors = [err21];
                } else {
                  vErrors.push(err21);
                }
                errors++;
              }
            }
          } else {
            const err22 = {
              instancePath: instancePath + "/activeActors/" + i3,
              schemaPath: "#/properties/activeActors/contains/type",
              keyword: "type",
              params: { type: "object" },
              message: "must be object"
            };
            if (vErrors === null) {
              vErrors = [err22];
            } else {
              vErrors.push(err22);
            }
            errors++;
          }
          var _valid1 = _errs21 === errors;
          if (_valid1) {
            count0++;
            if (count0 > 1) {
              valid12 = false;
              break;
            }
            valid12 = true;
          }
        }
        if (!valid12) {
          const err23 = {
            instancePath: instancePath + "/activeActors",
            schemaPath: "#/properties/activeActors/contains",
            keyword: "contains",
            params: { minContains: 1, maxContains: 1 },
            message: "must contain at least 1 and no more than 1 valid item(s)"
          };
          if (vErrors === null) {
            vErrors = [err23];
          } else {
            vErrors.push(err23);
          }
          errors++;
        } else {
          errors = _errs20;
          if (vErrors !== null) {
            if (_errs20) {
              vErrors.length = _errs20;
            } else {
              vErrors = null;
            }
          }
        }
        let i4 = data6.length;
        let j0;
        if (i4 > 1) {
          outer0: for (; i4--;) {
            for (j0 = i4; j0--;) {
              if (func0(data6[i4], data6[j0])) {
                const err24 = {
                  instancePath: instancePath + "/activeActors",
                  schemaPath: "#/properties/activeActors/uniqueItems",
                  keyword: "uniqueItems",
                  params: { i: i4, j: j0 },
                  message:
                    "must NOT have duplicate items (items ## " +
                    j0 +
                    " and " +
                    i4 +
                    " are identical)"
                };
                if (vErrors === null) {
                  vErrors = [err24];
                } else {
                  vErrors.push(err24);
                }
                errors++;
                break outer0;
              }
            }
          }
        }
        if (!func13(data6, [["actorId"]])) {
          const err25 = {
            instancePath: instancePath + "/activeActors",
            schemaPath: "#/properties/activeActors/uniqueItemProperties",
            keyword: "uniqueItemProperties",
            params: {},
            message: 'must pass "uniqueItemProperties" keyword validation'
          };
          if (vErrors === null) {
            vErrors = [err25];
          } else {
            vErrors.push(err25);
          }
          errors++;
        }
      } else {
        const err26 = {
          instancePath: instancePath + "/activeActors",
          schemaPath: "#/properties/activeActors/type",
          keyword: "type",
          params: { type: "array" },
          message: "must be array"
        };
        if (vErrors === null) {
          vErrors = [err26];
        } else {
          vErrors.push(err26);
        }
        errors++;
      }
    }
    if (data.builtAt !== undefined) {
      let data10 = data.builtAt;
      if (typeof data10 === "string") {
        if (!pattern4.test(data10)) {
          const err27 = {
            instancePath: instancePath + "/builtAt",
            schemaPath: "#/$defs/timestamp/pattern",
            keyword: "pattern",
            params: {
              pattern:
                "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$"
            },
            message:
              'must match pattern "' +
              "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$" +
              '"'
          };
          if (vErrors === null) {
            vErrors = [err27];
          } else {
            vErrors.push(err27);
          }
          errors++;
        }
        if (!func8(data10, true)) {
          const err28 = {
            instancePath: instancePath + "/builtAt",
            schemaPath: "#/$defs/timestamp/validTimestamp",
            keyword: "validTimestamp",
            params: {},
            message: 'must pass "validTimestamp" keyword validation'
          };
          if (vErrors === null) {
            vErrors = [err28];
          } else {
            vErrors.push(err28);
          }
          errors++;
        }
      } else {
        const err29 = {
          instancePath: instancePath + "/builtAt",
          schemaPath: "#/$defs/timestamp/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err29];
        } else {
          vErrors.push(err29);
        }
        errors++;
      }
    }
    if (data.capacityPools !== undefined) {
      let data11 = data.capacityPools;
      if (Array.isArray(data11)) {
        if (data11.length < 1) {
          const err30 = {
            instancePath: instancePath + "/capacityPools",
            schemaPath: "#/properties/capacityPools/minItems",
            keyword: "minItems",
            params: { limit: 1 },
            message: "must NOT have fewer than 1 items"
          };
          if (vErrors === null) {
            vErrors = [err30];
          } else {
            vErrors.push(err30);
          }
          errors++;
        }
        const len4 = data11.length;
        for (let i5 = 0; i5 < len4; i5++) {
          if (
            !validate45(data11[i5], {
              instancePath: instancePath + "/capacityPools/" + i5,
              parentData: data11,
              parentDataProperty: i5,
              rootData,
              dynamicAnchors
            })
          ) {
            vErrors = vErrors === null ? validate45.errors : vErrors.concat(validate45.errors);
            errors = vErrors.length;
          }
        }
        let i6 = data11.length;
        let j1;
        if (i6 > 1) {
          outer1: for (; i6--;) {
            for (j1 = i6; j1--;) {
              if (func0(data11[i6], data11[j1])) {
                const err31 = {
                  instancePath: instancePath + "/capacityPools",
                  schemaPath: "#/properties/capacityPools/uniqueItems",
                  keyword: "uniqueItems",
                  params: { i: i6, j: j1 },
                  message:
                    "must NOT have duplicate items (items ## " +
                    j1 +
                    " and " +
                    i6 +
                    " are identical)"
                };
                if (vErrors === null) {
                  vErrors = [err31];
                } else {
                  vErrors.push(err31);
                }
                errors++;
                break outer1;
              }
            }
          }
        }
        if (!func13(data11, [["capacityPoolId"]])) {
          const err32 = {
            instancePath: instancePath + "/capacityPools",
            schemaPath: "#/properties/capacityPools/uniqueItemProperties",
            keyword: "uniqueItemProperties",
            params: {},
            message: 'must pass "uniqueItemProperties" keyword validation'
          };
          if (vErrors === null) {
            vErrors = [err32];
          } else {
            vErrors.push(err32);
          }
          errors++;
        }
      } else {
        const err33 = {
          instancePath: instancePath + "/capacityPools",
          schemaPath: "#/properties/capacityPools/type",
          keyword: "type",
          params: { type: "array" },
          message: "must be array"
        };
        if (vErrors === null) {
          vErrors = [err33];
        } else {
          vErrors.push(err33);
        }
        errors++;
      }
    }
    if (data.durability !== undefined) {
      let data13 = data.durability;
      if (data13 && typeof data13 == "object" && !Array.isArray(data13)) {
        if (data13.exactUsage === undefined) {
          const err34 = {
            instancePath: instancePath + "/durability",
            schemaPath: "#/properties/durability/required",
            keyword: "required",
            params: { missingProperty: "exactUsage" },
            message: "must have required property '" + "exactUsage" + "'"
          };
          if (vErrors === null) {
            vErrors = [err34];
          } else {
            vErrors.push(err34);
          }
          errors++;
        }
        if (data13.decisionRecords === undefined) {
          const err35 = {
            instancePath: instancePath + "/durability",
            schemaPath: "#/properties/durability/required",
            keyword: "required",
            params: { missingProperty: "decisionRecords" },
            message: "must have required property '" + "decisionRecords" + "'"
          };
          if (vErrors === null) {
            vErrors = [err35];
          } else {
            vErrors.push(err35);
          }
          errors++;
        }
        for (const key1 in data13) {
          if (!(key1 === "decisionRecords" || key1 === "exactUsage")) {
            const err36 = {
              instancePath: instancePath + "/durability",
              schemaPath: "#/properties/durability/additionalProperties",
              keyword: "additionalProperties",
              params: { additionalProperty: key1 },
              message: "must NOT have additional properties"
            };
            if (vErrors === null) {
              vErrors = [err36];
            } else {
              vErrors.push(err36);
            }
            errors++;
          }
        }
        if (data13.decisionRecords !== undefined) {
          if ("snapshot_pointers_and_reasons" !== data13.decisionRecords) {
            const err37 = {
              instancePath: instancePath + "/durability/decisionRecords",
              schemaPath: "#/properties/durability/properties/decisionRecords/const",
              keyword: "const",
              params: { allowedValue: "snapshot_pointers_and_reasons" },
              message: "must be equal to constant"
            };
            if (vErrors === null) {
              vErrors = [err37];
            } else {
              vErrors.push(err37);
            }
            errors++;
          }
        }
        if (data13.exactUsage !== undefined) {
          if ("ephemeral_only" !== data13.exactUsage) {
            const err38 = {
              instancePath: instancePath + "/durability/exactUsage",
              schemaPath: "#/properties/durability/properties/exactUsage/const",
              keyword: "const",
              params: { allowedValue: "ephemeral_only" },
              message: "must be equal to constant"
            };
            if (vErrors === null) {
              vErrors = [err38];
            } else {
              vErrors.push(err38);
            }
            errors++;
          }
        }
      } else {
        const err39 = {
          instancePath: instancePath + "/durability",
          schemaPath: "#/properties/durability/type",
          keyword: "type",
          params: { type: "object" },
          message: "must be object"
        };
        if (vErrors === null) {
          vErrors = [err39];
        } else {
          vErrors.push(err39);
        }
        errors++;
      }
    }
    if (data.expiresAt !== undefined) {
      let data16 = data.expiresAt;
      if (typeof data16 === "string") {
        if (!pattern4.test(data16)) {
          const err40 = {
            instancePath: instancePath + "/expiresAt",
            schemaPath: "#/$defs/timestamp/pattern",
            keyword: "pattern",
            params: {
              pattern:
                "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$"
            },
            message:
              'must match pattern "' +
              "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$" +
              '"'
          };
          if (vErrors === null) {
            vErrors = [err40];
          } else {
            vErrors.push(err40);
          }
          errors++;
        }
        if (!func8(data16, true)) {
          const err41 = {
            instancePath: instancePath + "/expiresAt",
            schemaPath: "#/$defs/timestamp/validTimestamp",
            keyword: "validTimestamp",
            params: {},
            message: 'must pass "validTimestamp" keyword validation'
          };
          if (vErrors === null) {
            vErrors = [err41];
          } else {
            vErrors.push(err41);
          }
          errors++;
        }
      } else {
        const err42 = {
          instancePath: instancePath + "/expiresAt",
          schemaPath: "#/$defs/timestamp/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err42];
        } else {
          vErrors.push(err42);
        }
        errors++;
      }
    }
    if (data.supervisorActorId !== undefined) {
      let data17 = data.supervisorActorId;
      if (typeof data17 === "string") {
        if (!pattern5.test(data17)) {
          const err43 = {
            instancePath: instancePath + "/supervisorActorId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err43];
          } else {
            vErrors.push(err43);
          }
          errors++;
        }
      } else {
        const err44 = {
          instancePath: instancePath + "/supervisorActorId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err44];
        } else {
          vErrors.push(err44);
        }
        errors++;
      }
    }
    if (data.viewId !== undefined) {
      let data18 = data.viewId;
      if (typeof data18 === "string") {
        if (!pattern5.test(data18)) {
          const err45 = {
            instancePath: instancePath + "/viewId",
            schemaPath: "#/$defs/stableId/pattern",
            keyword: "pattern",
            params: { pattern: "^[a-z][a-z0-9_-]{2,127}$" },
            message: 'must match pattern "' + "^[a-z][a-z0-9_-]{2,127}$" + '"'
          };
          if (vErrors === null) {
            vErrors = [err45];
          } else {
            vErrors.push(err45);
          }
          errors++;
        }
      } else {
        const err46 = {
          instancePath: instancePath + "/viewId",
          schemaPath: "#/$defs/stableId/type",
          keyword: "type",
          params: { type: "string" },
          message: "must be string"
        };
        if (vErrors === null) {
          vErrors = [err46];
        } else {
          vErrors.push(err46);
        }
        errors++;
      }
    }
    if (
      !func10(data, [
        {
          allowEqual: false,
          comparator: "timestamp",
          lowerProperty: "builtAt",
          upperProperty: "expiresAt"
        }
      ])
    ) {
      const err47 = {
        instancePath,
        schemaPath: "#/orderedProperties",
        keyword: "orderedProperties",
        params: {},
        message: 'must pass "orderedProperties" keyword validation'
      };
      if (vErrors === null) {
        vErrors = [err47];
      } else {
        vErrors.push(err47);
      }
      errors++;
    }
  } else {
    const err48 = {
      instancePath,
      schemaPath: "#/type",
      keyword: "type",
      params: { type: "object" },
      message: "must be object"
    };
    if (vErrors === null) {
      vErrors = [err48];
    } else {
      vErrors.push(err48);
    }
    errors++;
  }
  validate38.errors = vErrors;
  return errors === 0;
}
validate38.evaluated = { props: true, dynamicProps: false, dynamicItems: false };

const schemaDigests = Object.freeze({
  actor: "sha256:5718bce019e7301fe2e4bcb3685d776e32d24c72ff70789587615da9f73e9b9e",
  capabilities: "sha256:a077ad61a6867dba276f70bb48a88698b693176f5b652fa7dbb8d82df17695d0",
  capacity: "sha256:30d12694e12958b55412295e496f7ed4e5c60b437d6faa953f2ae4516583454a",
  "coordination-error": "sha256:082b6ec4cd672d19cc0f8e2e7ea993e2e27bb112a4acbc28a986b0cac880b3b2",
  evidence: "sha256:90664cc519aa5d1a1238a04acb5f05ca7023520e22d5812cefc9ad282334e91d",
  "model-policy": "sha256:7431f3ddbb4d88f7be1768badb9149d0cca1a6a92ffc6ffd33649b3944dc2712",
  negotiation: "sha256:eb4697149efdb99d74b34483718b1d9d335c2f97e2242989a74c8ae72e053e5f",
  "protocol-manifest": "sha256:a3c2633a912435663bab142f8e1f8b7e7e06a4326e10375e40140a7293e608a5",
  provisioner: "sha256:df9b99c34343bf3c8bee2df722221a8fbd557d9720b76f1a9254f23fc0833a75",
  role: "sha256:80a2835b451a4464fdddb12a24f9f9532e4865514cf97a2b957296b8729c0949",
  "santyr-meta": "sha256:416f65063749b7efd74c2e7ecbc7f2416945a82df94a4c19fb44a4583afe6b46",
  "task-contract": "sha256:b3699cb37ce0ee653a20ad28bfd7fe18624bae68d6d52b23bc7c0d98eedad9d7",
  "task-event": "sha256:ba4fcb87fd3fe031533f159115b89c6f32fbe9814cd58b9f5e26a23d1b2f89b0",
  "team-capacity": "sha256:a553993317fbd83d672cc279f7601b4887810e542686363006d9627aae493b50"
});
export function schemaDigest(name) {
  const value = schemaDigests[name];
  if (value === undefined) throw new Error("unknown schema: " + name);
  return value;
}
