import { defineWorkspace } from "vitest/config";

export default defineWorkspace(["tests/**/*.test.ts", "packages/*/vitest.config.ts"]);
