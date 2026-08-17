import { afterEach, describe, expect, it, vi } from "vitest";
import { operationsClient } from "./operations-client";

afterEach(() => vi.unstubAllGlobals());

describe("operationsClient", () => {
  it("sends every operational filter to the same-origin API", async () => {
    const response = { data: [], summary: {}, meta: {}, filters: {} };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(response));
    vi.stubGlobal("fetch", fetchMock);

    await expect(operationsClient.list({
      page: 2,
      dateFrom: "2026-08-01",
      dateTo: "2026-08-15",
      eventId: "4",
      sellerId: "9",
      status: "payment_failed",
      search: " transaction-id ",
    })).resolves.toEqual(response);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/operations/orders?page=2&per_page=15&date_from=2026-08-01&date_to=2026-08-15&event_id=4&seller_id=9&status=payment_failed&search=transaction-id",
      { credentials: "same-origin", headers: { Accept: "application/json" } },
    );
  });

  it("rejects failed operational requests", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 500 })));

    await expect(operationsClient.list()).rejects.toThrow("Operational API request failed: 500");
  });
});
