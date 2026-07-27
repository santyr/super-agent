/* eslint-disable @typescript-eslint/no-unused-vars, no-redeclare */
"use strict";
export const validateEvidence = validate22;
const schema33 = {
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
const schema34 = { pattern: "^[a-z][a-z0-9_-]{2,127}$", type: "string" };
const schema35 = { pattern: "^sha256:[0-9a-f]{64}$", type: "string" };
const schema38 = {
  pattern:
    "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$",
  type: "string",
  validTimestamp: true
};
const func7 = Object.prototype.hasOwnProperty;
const func1 = (value) => Array.from(value).length;
const func10 = function exactTimestamp(value) {
  if (typeof value !== "string") return false;
  const milliseconds = Date.parse(value);
  if (!Number.isFinite(milliseconds)) return false;
  const normalized = value.length === 20 ? value.slice(0, -1) + ".000Z" : value;
  return new Date(milliseconds).toISOString() === normalized;
};
const pattern4 = new RegExp("^[a-z][a-z0-9_-]{2,127}$", "u");
const pattern5 = new RegExp("^sha256:[0-9a-f]{64}$", "u");
const pattern8 = new RegExp(
  "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$",
  "u"
);

function validate22(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}
) {
  /*# sourceURL="https://schemas.santyr.dev/super-agent/evidence/v1" */ let vErrors = null;
  let errors = 0;
  const evaluated0 = validate22.evaluated;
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
      if (!func7.call(schema33.properties, key0)) {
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
        if (!pattern4.test(data0)) {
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
        if (!pattern5.test(data1)) {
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
        if (!pattern4.test(data3)) {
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
        if (!pattern4.test(data5)) {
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
        if (!pattern8.test(data8)) {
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
        if (!func10(data8, true)) {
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
          params: { allowedValues: schema33.properties.result.enum },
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
        if (!pattern4.test(data10)) {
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
  validate22.errors = vErrors;
  return errors === 0;
}
validate22.evaluated = { props: true, dynamicProps: false, dynamicItems: false };

export const validateManifest = validate23;
const schema40 = {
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
const schema41 = {
  pattern:
    "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-((0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(\\.(0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$",
  type: "string"
};
const schema42 = { pattern: "^[a-z][a-z0-9_-]*(\\.[a-z][a-z0-9_-]*)+$", type: "string" };
const schema43 = { pattern: "^sha256:[0-9a-f]{64}$", type: "string" };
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
const func13 = function orderedProperties(value, rules) {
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
const pattern10 = new RegExp(
  "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-((0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(\\.(0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$",
  "u"
);
const pattern11 = new RegExp("^[a-z][a-z0-9_-]*(\\.[a-z][a-z0-9_-]*)+$", "u");

function validate23(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}
) {
  /*# sourceURL="https://schemas.santyr.dev/super-agent/protocol-manifest/v1" */ let vErrors = null;
  let errors = 0;
  const evaluated0 = validate23.evaluated;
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
      if (!func7.call(schema40.properties, key0)) {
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
        if (!pattern10.test(data0)) {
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
            if (!pattern11.test(data2)) {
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
        if (!pattern5.test(data3)) {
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
            if (!pattern10.test(data5)) {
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
            if (!pattern10.test(data6)) {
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
          !func13(data4, [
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
        if (!pattern5.test(data8)) {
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
        if (!pattern10.test(data9)) {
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
        if (!pattern5.test(data10)) {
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
        if (!pattern10.test(data11)) {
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
  validate23.errors = vErrors;
  return errors === 0;
}
validate23.evaluated = { props: true, dynamicProps: false, dynamicItems: false };

export const validateTaskContract = validate24;
const schema50 = {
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
const schema51 = { pattern: "^[a-z][a-z0-9_-]{2,127}$", type: "string" };
const schema53 = { pattern: "^[a-z][a-z0-9_-]*(?::[a-z][a-z0-9_-]*)*$", type: "string" };
const schema54 = {
  pattern:
    "^\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])T([01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(\\.\\d{3})?Z$",
  type: "string",
  validTimestamp: true
};
const schema63 = { pattern: "^sha256:[0-9a-f]{64}$", type: "string" };
const schema64 = {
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
const pattern21 = new RegExp("^[a-z][a-z0-9_-]*(?::[a-z][a-z0-9_-]*)*$", "u");
const func25 = function distinctProperties(value, names) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const values = names.map((name) => value[name]);
  return values.every((entry, index) => values.indexOf(entry) === index);
};
const schema55 = {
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
const schema57 = { pattern: "^[a-z][a-z0-9_-]{1,63}$", type: "string" };
const pattern24 = new RegExp("^[a-z][a-z0-9_-]{1,63}$", "u");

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
        if (!pattern4.test(data1)) {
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
        if (!pattern24.test(data4)) {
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
          params: { allowedValues: schema55.properties.type.enum },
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
  validate25.errors = vErrors;
  return errors === 0;
}
validate25.evaluated = { props: true, dynamicProps: false, dynamicItems: false };

function validate24(
  data,
  { instancePath = "", parentData, parentDataProperty, rootData = data, dynamicAnchors = {} } = {}
) {
  /*# sourceURL="https://schemas.santyr.dev/super-agent/task-contract/v1" */ let vErrors = null;
  let errors = 0;
  const evaluated0 = validate24.evaluated;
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
          if (!pattern4.test(data4)) {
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
            if (!pattern4.test(data5)) {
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
      if (!func7.call(schema50.properties, key0)) {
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
            if (!pattern21.test(data11)) {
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
        if (!pattern8.test(data13)) {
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
        if (!func10(data13, true)) {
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
            !validate25(data14[i4], {
              instancePath: instancePath + "/criteria/" + i4,
              parentData: data14,
              parentDataProperty: i4,
              rootData,
              dynamicAnchors
            })
          ) {
            vErrors = vErrors === null ? validate25.errors : vErrors.concat(validate25.errors);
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
            if (!pattern4.test(data17)) {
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
        if (!pattern4.test(data19)) {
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
        if (!pattern4.test(data20)) {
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
        if (!pattern4.test(data21)) {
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
        if (!pattern4.test(data23)) {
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
        if (!pattern5.test(data24)) {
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
          params: { allowedValues: schema64.enum },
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
          params: { allowedValues: schema50.properties.tier.enum },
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
        if (!pattern8.test(data28)) {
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
        if (!func10(data28, true)) {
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
        if (!pattern4.test(data29)) {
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
    if (!func25(data, ["ownerId", "verifierId"])) {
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
      !func13(data, [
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
  validate24.errors = vErrors;
  return errors === 0;
}
validate24.evaluated = { props: true, dynamicProps: false, dynamicItems: false };

const schemaDigests = Object.freeze({
  actor: "sha256:5718bce019e7301fe2e4bcb3685d776e32d24c72ff70789587615da9f73e9b9e",
  capabilities: "sha256:a077ad61a6867dba276f70bb48a88698b693176f5b652fa7dbb8d82df17695d0",
  capacity: "sha256:47b8f4560421bd63326af6f2dab26ec5a10a7239014a424f3613160d44524582",
  "coordination-error": "sha256:082b6ec4cd672d19cc0f8e2e7ea993e2e27bb112a4acbc28a986b0cac880b3b2",
  evidence: "sha256:90664cc519aa5d1a1238a04acb5f05ca7023520e22d5812cefc9ad282334e91d",
  "model-policy": "sha256:7431f3ddbb4d88f7be1768badb9149d0cca1a6a92ffc6ffd33649b3944dc2712",
  negotiation: "sha256:eb4697149efdb99d74b34483718b1d9d335c2f97e2242989a74c8ae72e053e5f",
  "protocol-manifest": "sha256:a3c2633a912435663bab142f8e1f8b7e7e06a4326e10375e40140a7293e608a5",
  provisioner: "sha256:df9b99c34343bf3c8bee2df722221a8fbd557d9720b76f1a9254f23fc0833a75",
  role: "sha256:80a2835b451a4464fdddb12a24f9f9532e4865514cf97a2b957296b8729c0949",
  "santyr-meta": "sha256:416f65063749b7efd74c2e7ecbc7f2416945a82df94a4c19fb44a4583afe6b46",
  "task-contract": "sha256:b3699cb37ce0ee653a20ad28bfd7fe18624bae68d6d52b23bc7c0d98eedad9d7",
  "task-event": "sha256:ba4fcb87fd3fe031533f159115b89c6f32fbe9814cd58b9f5e26a23d1b2f89b0"
});
export function schemaDigest(name) {
  const value = schemaDigests[name];
  if (value === undefined) throw new Error("unknown schema: " + name);
  return value;
}
