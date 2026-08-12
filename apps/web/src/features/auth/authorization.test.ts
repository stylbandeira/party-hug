import { describe, expect, it } from "vitest";
import { isProfileAllowed } from "./authorization";

describe("profile authorization", () => {
  const adminOnly = ["admin"] as const;

  it("allows administrators into admin routes", () => {
    expect(isProfileAllowed("admin", adminOnly)).toBe(true);
  });

  it.each(["company", "client"] as const)("rejects the %s profile from admin routes", (profile) => {
    expect(isProfileAllowed(profile, adminOnly)).toBe(false);
  });

  it("rejects a missing authenticated profile", () => {
    expect(isProfileAllowed(null, adminOnly)).toBe(false);
  });
});
