import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("ThemeToggle", () => {
  const source = readFileSync(resolve(process.cwd(), "src/components/theme-toggle.tsx"), "utf8");

  it("offers clear and dark themes and persists the preference", () => {
    expect(source).toContain("Tema claro");
    expect(source).toContain("Tema escuro");
    expect(source).toContain('localStorage.setItem("party-hug-theme"');
  });
});
