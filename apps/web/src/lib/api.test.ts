import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("apiFetch", () => {
  it("uses the configured public API URL and returns JSON", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://web-ci.test/api");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: "ok" }), {
        headers: { "Content-Type": "application/json" },
        status: 200,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const { apiFetch } = await import("./api");
    const result = await apiFetch<{ status: string }>("/health");

    expect(result).toEqual({ status: "ok" });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://web-ci.test/api/health",
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("throws when the API response is not successful", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://web-ci.test/api");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 500 })));

    const { apiFetch } = await import("./api");

    await expect(apiFetch("/health")).rejects.toThrow("API request failed: 500");
  });
});

