import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const stylesDirectory = resolve(process.cwd(), "src/styles");
const tokens = readFileSync(resolve(stylesDirectory, "design-tokens.css"), "utf8");
const globals = readFileSync(resolve(stylesDirectory, "globals.css"), "utf8");

describe("Party Hug Web design tokens", () => {
  it.each([
    "--color-primary",
    "--color-secondary",
    "--app-background",
    "--color-text",
    "--color-border",
    "--color-disabled",
    "--color-warning",
    "--color-error",
    "--color-success",
    "--space-md",
    "--radius-md",
    "--shadow-card",
  ])("defines %s in the central token source", (token) => {
    expect(tokens).toContain(token);
  });

  it("keeps literal hexadecimal colors out of component styles", () => {
    expect(globals).not.toMatch(/#[\da-f]{3,8}\b/i);
  });
});
