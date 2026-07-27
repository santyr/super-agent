export type * from "./generated/types.js";

import type { EvidenceRecord, ProtocolManifest, TaskContract } from "./generated/types.js";

export interface ValidationError {
  instancePath: string;
  keyword: string;
  message?: string;
  params: Record<string, unknown>;
  schemaPath: string;
}

export interface StandaloneValidator<T> {
  (value: unknown): value is T;
  errors: ValidationError[] | null;
}

export declare const validateTaskContract: StandaloneValidator<TaskContract>;
export declare const validateEvidence: StandaloneValidator<EvidenceRecord>;
export declare const validateManifest: StandaloneValidator<ProtocolManifest>;
export declare function schemaDigest(name: string): string;
