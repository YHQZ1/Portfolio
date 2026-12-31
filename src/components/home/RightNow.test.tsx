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
    ["the early hours", "2026-12-28T20:00:00Z", "Hibernating."],
    ["before work", "2026-12-29T03:00:00Z", "Percolating."],
    ["a Monday at work", "2026-12-28T05:45:00Z", "Orchestrating."],
    ["a Tuesday at work", "2026-12-29T05:45:00Z", "Architecting."],
    ["a Wednesday at work", "2026-12-30T05:45:00Z", "Synthesizing."],
    ["a Thursday at work", "2026-12-31T05:45:00Z", "Untangling."],
    ["a Friday at work", "2027-01-01T05:45:00Z", "Calibrating."],
    ["the last minute of work", "2026-12-29T13:59:00Z", "Architecting."],
    ["the evening break", "2026-12-29T14:00:00Z", "Unwinding."],
    ["own time", "2026-12-29T16:00:00Z", "Prototyping."],
    ["a quiet Saturday", "2027-01-02T06:45:00Z", "Idling."],
    ["a quiet Sunday", "2027-01-03T06:45:00Z", "Idling."],
  ])("describes %s", (_, instant, line) => {
    show(instant);

    expect(screen.getByText(line)).toBeTruthy();
  });

  it.each([
    ["Saturday", "2027-01-02", "Building."],
    ["Sunday", "2027-01-03", "Shipping."],
  ])("notices a push on %s", async (_, date, line) => {
    show(`${date}T05:30:00Z`, pushed(date, 4));

    expect(await screen.findByText(line)).toBeTruthy();
  });

  it("notices a late night of work", async () => {
    show("2026-12-28T20:00:00Z", pushed("2026-12-29", 2));

    expect(await screen.findByText("Overclocking.")).toBeTruthy();
  });

  it("spells the status out letter by letter for the flip", () => {
    const { container } = show("2026-12-29T05:45:00Z");

    const letters = container.querySelectorAll(".split-flap > span");
    expect(letters).toHaveLength("Architecting.".length);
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
