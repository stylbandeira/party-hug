import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

describe("Party Hug brand assets", () => {
  it.each([
    "public/brand/party-hug-logo-light.png",
    "public/brand/party-hug-logo-light.svg",
    "public/brand/party-hug-logo-dark.svg",
    "public/brand/party-hug-icon.png",
    "public/brand/favicon.ico",
    "src/app/favicon.ico",
  ])("provides %s", (asset) => {
    expect(existsSync(resolve(root, asset))).toBe(true);
  });

  it("supports complete, icon-only, light and dark logo variants", () => {
    const component = readFileSync(resolve(root, "src/components/brand-logo.tsx"), "utf8");
    expect(component).toContain('surface?: "dark" | "light"');
    expect(component).toContain("iconOnly?: boolean");
    expect(component).toContain("Party <strong>Hug</strong>");
  });
});
