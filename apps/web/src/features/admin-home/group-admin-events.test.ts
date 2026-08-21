import { describe, expect, it } from "vitest";
import type { EventResponse, EventStatus } from "@/types/event";
import { groupAdminEvents } from "./group-admin-events";

const event = (id: number, startsAt: string, endsAt: string, status: EventStatus = "active"): EventResponse => ({
  id,
  name: `Evento ${id}`,
  image_url: null,
  cover_image_url: null,
  starts_at: startsAt,
  ends_at: endsAt,
  payment_mode: "prepaid",
  status,
  created_by: 1,
  created_at: startsAt,
  updated_at: startsAt,
});

describe("groupAdminEvents", () => {
  const now = new Date("2026-09-20T20:00:00.000Z");

  it("separates active, upcoming and latest events", () => {
    const groups = groupAdminEvents([
      event(1, "2026-09-20T18:00:00.000Z", "2026-09-20T23:00:00.000Z"),
      event(2, "2026-09-22T20:00:00.000Z", "2026-09-22T23:00:00.000Z", "draft"),
      event(3, "2026-09-18T20:00:00.000Z", "2026-09-18T23:00:00.000Z", "finished"),
    ], now);

    expect(groups.active.map(({ id }) => id)).toEqual([1]);
    expect(groups.upcoming.map(({ id }) => id)).toEqual([2]);
    expect(groups.latest.map(({ id }) => id)).toEqual([3]);
  });

  it("sorts upcoming ascending and latest descending", () => {
    const groups = groupAdminEvents([
      event(1, "2026-09-25T20:00:00.000Z", "2026-09-25T23:00:00.000Z"),
      event(2, "2026-09-22T20:00:00.000Z", "2026-09-22T23:00:00.000Z"),
      event(3, "2026-09-17T20:00:00.000Z", "2026-09-17T23:00:00.000Z"),
      event(4, "2026-09-18T20:00:00.000Z", "2026-09-18T23:00:00.000Z"),
    ], now);

    expect(groups.upcoming.map(({ id }) => id)).toEqual([2, 1]);
    expect(groups.latest.map(({ id }) => id)).toEqual([4, 3]);
  });

  it("does not show cancelled future events", () => {
    const groups = groupAdminEvents([event(1, "2026-09-22T20:00:00.000Z", "2026-09-22T23:00:00.000Z", "cancelled")], now);
    expect(groups.upcoming).toEqual([]);
  });

  it("keeps a published-time-window event in active even if its status is stale", () => {
    const groups = groupAdminEvents([
      event(8, "2026-09-20T18:00:00.000Z", "2026-09-20T23:00:00.000Z", "draft"),
    ], now);

    expect(groups.active.map(({ id }) => id)).toEqual([8]);
    expect(groups.latest).toEqual([]);
  });
});
