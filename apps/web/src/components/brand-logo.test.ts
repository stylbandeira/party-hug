import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

describe("Party Hug brand assets", () => {
  it.each([
    "public/brand/party-hug-logo-light.svg",
    "public/brand/party-hug-logo-dark.svg",
    "public/brand/party-hug-icon.png",
    "src/app/icon.png",
  ])("provides %s", (asset) => {
    expect(existsSync(resolve(root, asset))).toBe(true);
  });

  it("uses the current Mobile logo in every Web entry point", () => {
    const mobileLogo = readFileSync(
      resolve(root, "../mobile/assets/logos/party-hug-icon-transparent.png"),
    );

    expect(readFileSync(resolve(root, "public/brand/party-hug-icon.png"))).toEqual(mobileLogo);
    expect(readFileSync(resolve(root, "src/app/icon.png"))).toEqual(mobileLogo);
  });

  it("supports complete, icon-only, light and dark logo variants", () => {
    const component = readFileSync(resolve(root, "src/components/brand-logo.tsx"), "utf8");
    expect(component).toContain('surface?: "dark" | "light"');
    expect(component).toContain("iconOnly?: boolean");
    expect(component).toContain("Party <strong>Hug</strong>");
  });
});
