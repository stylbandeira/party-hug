import { afterEach, describe, expect, it, vi } from "vitest";
import { EventApiError, eventClient } from "./event-client";

afterEach(() => vi.unstubAllGlobals());

describe("eventClient", () => {
  const payload = { name: "Festival", date: "2026-09-20", end_date: "2026-09-22", start_time: "20:00", end_time: "08:00", payment_mode: "prepaid" as const };

  it("lists events through the same-origin BFF", async () => {
    const events = [{ id: 1, name: "Festival" }];
    const fetchMock = vi.fn().mockResolvedValue(Response.json(events));
    vi.stubGlobal("fetch", fetchMock);
    await expect(eventClient.list()).resolves.toEqual(events);
    expect(fetchMock).toHaveBeenCalledWith("/api/events", expect.objectContaining({ method: "GET", credentials: "same-origin" }));
  });

  it("loads filtered event history through the same-origin BFF", async () => {
    const response = { data: [], links: {}, meta: { current_page: 1, last_page: 1, per_page: 15, total: 0 } };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(response));
    vi.stubGlobal("fetch", fetchMock);

    await expect(eventClient.history({ page: 2, name: " Festival ", dateFrom: "2026-07-01", dateTo: "2026-07-31", status: "finished" })).resolves.toEqual(response);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/events/history?page=2&per_page=15&name=Festival&date_from=2026-07-01&date_to=2026-07-31&status=finished",
      expect.objectContaining({ method: "GET", credentials: "same-origin" }),
    );
  });

  it("deletes an event through the same-origin BFF", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(eventClient.delete(7)).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith("/api/events/7", expect.objectContaining({ method: "DELETE", credentials: "same-origin" }));
  });

  it("loads one event through the details BFF", async () => {
    const event = { id: 7, name: "Festival" };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(event));
    vi.stubGlobal("fetch", fetchMock);
    await expect(eventClient.show(7)).resolves.toEqual(event);
    expect(fetchMock).toHaveBeenCalledWith("/api/events/7", expect.objectContaining({ method: "GET", credentials: "same-origin" }));
  });

  it("creates an event through the same-origin BFF", async () => {
    const event = { id: 1, name: "Festival" };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(event, { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(eventClient.create(payload)).resolves.toEqual(event);
    expect(fetchMock).toHaveBeenCalledWith("/api/events", expect.objectContaining({ method: "POST", body: expect.any(FormData), credentials: "same-origin" }));
    const requestBody = fetchMock.mock.calls[0]?.[1]?.body as FormData;
    expect(requestBody.get("name")).toBe("Festival");
    expect(requestBody.get("end_date")).toBe("2026-09-22");
  });

  it("preserves field validation errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ message: "Invalid", errors: { end_time: ["Horário inválido."] } }, { status: 422 })));
    try {
      await eventClient.create(payload);
      expect.unreachable("The request should reject");
    } catch (error) {
      expect(error).toBeInstanceOf(EventApiError);
      expect((error as EventApiError).errors).toEqual({ end_time: ["Horário inválido."] });
    }
  });
});
