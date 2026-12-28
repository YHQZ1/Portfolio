import { vi } from "vitest";

export function setMedia(matching: string) {
  const original = window.matchMedia;
  window.matchMedia = (query: string) => ({
    ...original(query),
    matches: query.includes(matching),
  });
  return () => {
    window.matchMedia = original;
  };
}

export function setScroll(y: number) {
  Object.defineProperty(window, "scrollY", { configurable: true, value: y });
  window.dispatchEvent(new Event("scroll"));
}

export function manualFrames() {
  let queue = new Map<number, FrameRequestCallback>();
  let id = 0;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    queue.set(++id, callback);
    return id;
  });
  vi.stubGlobal("cancelAnimationFrame", (handle: number) => {
    queue.delete(handle);
  });

  return (time: number) => {
    const due = queue;
    queue = new Map();
    due.forEach((callback) => callback(time));
  };
}
