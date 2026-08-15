import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const fileHash = (path: string) => createHash("sha256").update(readFileSync(path)).digest("hex");

describe("Party Hug brand assets", () => {
  it.each([
    "public/brand/party-hug-logo-light.svg",
    "public/brand/party-hug-logo-dark.svg",
    "public/brand/party-hug-icon.png",
    "src/app/icon.png",
  ])("provides %s", (asset) => {
    expect(existsSync(resolve(root, asset))).toBe(true);
  });

  it.each(["users-mobile", "admin-mobile"])(
    "uses the current %s logo in every Web entry point",
    (mobileApp) => {
      const mobileLogoHash = fileHash(
        resolve(root, `../${mobileApp}/assets/logos/party-hug-icon-transparent.png`),
      );

      expect(fileHash(resolve(root, "public/brand/party-hug-icon.png"))).toBe(mobileLogoHash);
      expect(fileHash(resolve(root, "src/app/icon.png"))).toBe(mobileLogoHash);
    },
  );

  it("supports complete, icon-only, light and dark logo variants", () => {
    const component = readFileSync(resolve(root, "src/components/brand-logo.tsx"), "utf8");
    expect(component).toContain('surface?: "dark" | "light"');
    expect(component).toContain("iconOnly?: boolean");
    expect(component).toContain("Party <strong>Hug</strong>");
  });
});
