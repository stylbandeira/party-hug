const { afterEach, describe, expect, it, jest } = require("@jest/globals");

afterEach(() => {
  delete process.env.EXPO_PUBLIC_API_URL;
  jest.restoreAllMocks();
  jest.resetModules();
});

describe("apiFetch", () => {
  it("uses the configured public API URL and returns JSON", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://mobile-ci.test/api";
    global.fetch = jest.fn().mockResolvedValue({
      json: jest.fn().mockResolvedValue({ status: "ok" }),
      ok: true,
      status: 200,
    });

    const { apiFetch } = require("./api-client");
    const result = await apiFetch("/health");

    expect(result).toEqual({ status: "ok" });
    expect(global.fetch).toHaveBeenCalledWith(
      "https://mobile-ci.test/api/health",
      expect.objectContaining({
        headers: expect.objectContaining({ Accept: "application/json" }),
      }),
    );
  });

  it("throws when the API response is not successful", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://mobile-ci.test/api";
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 });

    const { apiFetch } = require("./api-client");

    await expect(apiFetch("/health")).rejects.toThrow("API request failed: 500");
  });
});
