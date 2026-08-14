import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { AUTH_COOKIE } from "./routes/auth-routes";
import { config, proxy } from "./proxy";

describe("authenticated route proxy", () => {
  it("redirects requests without an authentication cookie", () => {
    const response = proxy(new NextRequest("http://partyhug.test/dashboard"));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://partyhug.test/entrar");
  });

  it("allows requests carrying the authentication cookie", () => {
    const request = new NextRequest("http://partyhug.test/dashboard", {
      headers: { cookie: `${AUTH_COOKIE}=token` },
    });

    expect(proxy(request).headers.get("x-middleware-next")).toBe("1");
  });

  it("protects the entire admin route tree", () => {
    expect(config.matcher).toContain("/admin/:path*");
  });
});
