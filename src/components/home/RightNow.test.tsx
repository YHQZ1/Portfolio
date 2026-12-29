import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import RightNow from "./RightNow";

const show = (instant: string, contributions: object[] = []) => {
  vi.useFakeTimers({
    now: new Date(instant),
    toFake: ["Date", "setInterval", "clearInterval"],
  });
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ contributions }),
  });
  vi.stubGlobal("fetch", fetchMock);
  return { ...render(<RightNow />), fetchMock };
};

const pushed = (date: string, count: number) => [{ date, count, level: 2 }];

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("RightNow", () => {
  it.each([
    ["before work", "2026-12-29T03:00:00Z", "Not at my desk yet."],
    ["a weekday at work", "2026-12-29T05:45:00Z", "At my desk at TraceLink."],
    ["a weekday evening", "2026-12-29T13:00:00Z", "Logged off, mostly."],
    ["a quiet weekend", "2027-01-02T06:45:00Z", "No deploys today."],
    ["a quiet night", "2026-12-28T20:00:00Z", "Asleep, hopefully."],
  ])("describes %s", (_, instant, line) => {
    show(instant);

    expect(screen.getByText(line)).toBeTruthy();
  });

  it("says shipping on a weekend with something pushed", async () => {
    show("2027-01-02T05:30:00Z", pushed("2027-01-02", 4));

    expect(await screen.findByText("Shipping my own stuff.")).toBeTruthy();
  });

  it("notices a late night of work", async () => {
    show("2026-12-28T20:00:00Z", pushed("2026-12-29", 2));

    expect(await screen.findByText("One more commit.")).toBeTruthy();
  });

  it("keeps time and stops when removed", async () => {
    const view = show("2026-12-29T06:30:00Z");
    await waitFor(() => expect(view.fetchMock).toHaveBeenCalled());

    act(() => vi.advanceTimersByTime(5000));
    expect(view.container.querySelector("time")?.getAttribute("datetime")).toBe(
      "12:00:05+05:30"
    );

    act(() => vi.advanceTimersByTime(60 * 60_000 - 5000));
    expect(screen.getByText("13:00:00")).toBeTruthy();

    expect(view.container.textContent).toContain("Tuesday, 29 Dec");

    view.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
