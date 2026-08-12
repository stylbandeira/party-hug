import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const components = ["button", "input", "select", "date-picker", "time-picker", "modal", "card", "table", "pagination", "search", "badge", "loading", "state", "confirm-dialog"];

describe("reusable UI components", () => {
  it.each(components)("provides the %s component", (name) => expect(existsSync(resolve(root, `src/components/ui/${name}.tsx`))).toBe(true));
  it("exports the complete public API", () => {
    const barrel = readFileSync(resolve(root, "src/components/ui/index.ts"), "utf8");
    components.forEach((name) => expect(barrel).toContain(`./${name}`));
  });
  it("builds ConfirmDialog by reusing Modal", () => {
    const source = readFileSync(resolve(root, "src/components/ui/confirm-dialog.tsx"), "utf8");
    expect(source).toContain('from "./modal"');
    expect(source).toContain("<Modal");
  });
});
