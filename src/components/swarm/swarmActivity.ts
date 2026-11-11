import { useSyncExternalStore } from "react";

/*
 * Whether a swarm build is on screen. Some controls (the theme toggle) can't
 * show their effect while the swarm's picture of the page covers it, so they
 * read this and sit out until the swarm is gone.
 */

let active = false;
const listeners = new Set<() => void>();

export function setSwarmActive(next: boolean) {
  if (next === active) return;
  active = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSwarmActive(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => active,
    () => false
  );
}
