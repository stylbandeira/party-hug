import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

afterEach(() => vi.unstubAllGlobals());

describe("event image proxy", () => {
  it("serves an API image without exposing the internal Docker hostname", async () => {
    vi.stubEnv("API_INTERNAL_URL", "http://nginx/api");
    const fetchMock = vi.fn().mockResolvedValue(new Response("image", { status: 200, headers: { "Content-Type": "image/jpeg" } }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(new Request("http://web/event-images/event.jpg"), { params: Promise.resolve({ filename: "event.jpg" }) });

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/jpeg");
    expect(fetchMock).toHaveBeenCalledWith(expect.stringMatching(/^http:\/\/(nginx|localhost:8000)\/event-images\/event\.jpg$/), { cache: "force-cache" });
  });

  it("rejects unsafe filenames", async () => {
    const response = await GET(new Request("http://web/event-images/file"), { params: Promise.resolve({ filename: "../.env" }) });
    expect(response.status).toBe(400);
  });
});
