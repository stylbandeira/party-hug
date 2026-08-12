import { afterEach, describe, expect, it, vi } from "vitest";
import { consumptionCardClient } from "./consumption-card-client";

afterEach(() => vi.unstubAllGlobals());

describe("consumptionCardClient", () => {
  it("lists paginated cards from an event through the BFF", async () => {
    const payload = { data: [], links: {}, meta: { current_page: 2, last_page: 2, per_page: 15, total: 16 } };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(payload));
    vi.stubGlobal("fetch", fetchMock);

    await expect(consumptionCardClient.listByEvent(7, 2)).resolves.toEqual(payload);
    expect(fetchMock).toHaveBeenCalledWith("/api/events/7/cards?page=2", expect.objectContaining({ method: "GET", credentials: "same-origin" }));
  });

  it("exposes errors returned by the BFF", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ message: "Evento não encontrado." }, { status: 404 })));
    await expect(consumptionCardClient.listByEvent(999)).rejects.toMatchObject({ status: 404, message: "Evento não encontrado." });
  });
});
