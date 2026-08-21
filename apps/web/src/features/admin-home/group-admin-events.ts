import type { EventResponse } from "@/types/event";

export type AdminEventGroups = {
  active: EventResponse[];
  upcoming: EventResponse[];
  latest: EventResponse[];
};

export function groupAdminEvents(events: EventResponse[], now = new Date()): AdminEventGroups {
  const timestamp = now.getTime();
  const byStartAscending = (left: EventResponse, right: EventResponse) => Date.parse(left.starts_at) - Date.parse(right.starts_at);
  const byEndDescending = (left: EventResponse, right: EventResponse) => Date.parse(right.ends_at) - Date.parse(left.ends_at);

  return {
    active: events
      .filter((event) => !["cancelled", "finished"].includes(event.status) && Date.parse(event.starts_at) <= timestamp && Date.parse(event.ends_at) >= timestamp)
      .sort(byStartAscending),
    upcoming: events
      .filter((event) => !["cancelled", "finished"].includes(event.status) && Date.parse(event.starts_at) > timestamp)
      .sort(byStartAscending),
    latest: events
      .filter((event) => !["cancelled"].includes(event.status) && (event.status === "finished" || Date.parse(event.ends_at) < timestamp))
      .sort(byEndDescending),
  };
}
