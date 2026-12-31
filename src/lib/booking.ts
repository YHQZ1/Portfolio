import type { MouseEvent } from "react";

export const CAL_LINK = "uttkarsh-ruparel/connect";
export const BOOKING_URL = `https://cal.com/${CAL_LINK}`;
export const BOOKING_EVENT = "booking:open";

export function openBooking(event: MouseEvent) {
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;

  event.preventDefault();
  window.dispatchEvent(new Event(BOOKING_EVENT));
}
