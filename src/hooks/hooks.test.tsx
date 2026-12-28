import { act, renderHook, waitFor } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { calculateExperience } from "../data/skills";
import { prefersReducedMotion } from "../lib/motion";
import { useContributions } from "./useContributions";
import { usePageMeta } from "./usePageMeta";
import { useScrollToHash } from "./useScrollToHash";
import { useSiteStats } from "./useSiteStats";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("useContributions", () => {
  it("reports a failed response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: false, status: 500 }))
    );
    const { result } = renderHook(() => useContributions("someone"));

    await waitFor(() => expect(result.current.failed).toBe(true));
  });

  it("ignores a request that was cancelled", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new DOMException("stopped", "AbortError");
      })
    );
    const { result } = renderHook(() => useContributions("someone"));
    await act(async () => {});

    expect(result.current.failed).toBe(false);
  });
});

describe("usePageMeta", () => {
  it("updates the tags that exist and skips the rest", () => {
    const tag = document.createElement("meta");
    tag.name = "description";
    document.head.append(tag);

    renderHook(() => usePageMeta({ title: "T", description: "D", path: "/t" }));

    expect(tag.content).toBe("D");
    expect(document.title).toBe("T");
    tag.remove();
  });
});

describe("useScrollToHash", () => {
  it("scrolls to the section named in the address", () => {
    vi.useFakeTimers();
    const target = document.createElement("div");
    target.id = "here";
    document.body.append(target);
    const scrolled = vi.spyOn(Element.prototype, "scrollIntoView");

    renderHook(() => useScrollToHash(), {
      wrapper: ({ children }: { children: ReactNode }) =>
        createElement(MemoryRouter, { initialEntries: ["/#here"] }, children),
    });
    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(scrolled).toHaveBeenCalled();
    target.remove();
  });
});

describe("useSiteStats", () => {
  it("copes with blocked storage and a failed request", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const fetch = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ visitors: 1, countries: 1, since: null }),
      })
      .mockRejectedValueOnce(new Error("offline"));
    vi.stubGlobal("fetch", fetch);

    const first = renderHook(() => useSiteStats());
    await waitFor(() => expect(first.result.current?.visitors).toBe(1));

    const second = renderHook(() => useSiteStats());
    await act(async () => {});
    expect(second.result.current).toBeNull();
  });
});

describe("small helpers", () => {
  it("counts whole years of experience", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-15T12:00:00"));

    expect(calculateExperience("2026-01-01")).toBe("<1 year");
    expect(calculateExperience("2025-06-15")).toBe("1 year");
    expect(calculateExperience("2024-06-16")).toBe("1 year");
    expect(calculateExperience("2024-07-01")).toBe("1 year");
    expect(calculateExperience("2023-01-01")).toBe("3 years");
  });

  it("assumes motion is fine where it cannot ask", () => {
    vi.stubGlobal("matchMedia", undefined);

    expect(prefersReducedMotion()).toBe(false);
  });
});
