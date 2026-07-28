import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repositoryRoot = join(dirname(fileURLToPath(import.meta.url)), "../..");

describe("canonical protocol collective capacity guidance", () => {
  it("requires self snapshots, acknowledged team views, and collective adjustment", async () => {
    let skill: string | null = null;
    try {
      skill = await readFile(join(repositoryRoot, "protocol/SKILL.md"), "utf8");
    } catch {
      // RED: absent canonical skill
    }
    expect(skill).not.toBeNull();
    if (!skill) return;
    expect(skill).toMatch(/^---\nname: super-agent\ndescription: Use when /);
    expect(skill).toContain("Every actor, including the supervisor");
    expect(skill).toContain("acknowledge");
    expect(skill).toContain("shared capacity pool");
    expect(skill).toContain("Never treat unknown or stale capacity as available");
    expect(skill).toContain("Never emit a bare percentage");
    expect(skill).toContain("cannot expand authority");
    expect(skill).toContain("snapshot pointers and reason codes");
  });
});
