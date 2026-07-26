import { readFile } from "node:fs/promises";

import { describe, expect, it } from "vitest";

describe("workspace", () => {
  it("declares only public package roots", async () => {
    const workspace = await readFile("pnpm-workspace.yaml", "utf8");

    expect(workspace).toContain("packages/*");
    expect(workspace).toContain("adapters/*");
    expect(workspace).toContain("transports/*");
    expect(workspace).toContain("provisioners/*");
    expect(workspace).not.toMatch(/\/home\/|Users\\|ssh[_-]|internal/i);
  });
});
