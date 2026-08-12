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

  it("normalizes and sends the single search term", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ data: [], links: {}, meta: {} }));
    vi.stubGlobal("fetch", fetchMock);

    await consumptionCardClient.listByEvent(7, 1, "  Maria Silva  ");
    expect(fetchMock).toHaveBeenCalledWith("/api/events/7/cards?page=1&search=Maria+Silva", expect.any(Object));
  });

  it("loads card details through the BFF", async () => {
    const payload = { id: 9, code: "CARD-9", movements: [] };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(payload));
    vi.stubGlobal("fetch", fetchMock);

    await expect(consumptionCardClient.show(9)).resolves.toEqual(payload);
    expect(fetchMock).toHaveBeenCalledWith("/api/cards/9", expect.objectContaining({ method: "GET", credentials: "same-origin" }));
  });

  it("loads card transactions through the BFF", async () => {
    const payload = { data: [], links: {}, meta: { total: 0 } };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(payload));
    vi.stubGlobal("fetch", fetchMock);

    await expect(consumptionCardClient.listTransactions(9)).resolves.toEqual(payload);
    expect(fetchMock).toHaveBeenCalledWith("/api/cards/9/transactions", expect.objectContaining({ method: "GET", credentials: "same-origin" }));
  });
});
