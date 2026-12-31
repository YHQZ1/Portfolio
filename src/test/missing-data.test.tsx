import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import StackCluster from "../components/home/StackCluster";
import { useNavState } from "../components/layout/nav/useNavState";
import Home from "../pages/Home";

vi.mock("../data/links", async (original) => ({
  ...(await original<typeof import("../data/links")>()),
  specialLinks: [],
}));

vi.mock("../data/featured", async (original) => ({
  ...(await original<typeof import("../data/featured")>()),
  FEATURED_PROJECTS: ["kprobe", "no-such-project"],
}));

vi.mock("../data/stackStories", async (original) => {
  const actual = await original<typeof import("../data/stackStories")>();
  const stories = { ...actual.STACK_STORIES };
  delete stories.Rust;
  return { STACK_STORIES: stories };
});

describe("with data missing", () => {
  it("does nothing when there is no handle to copy", () => {
    const { result } = renderHook(() => useNavState(), {
      wrapper: MemoryRouter,
    });

    expect(() => result.current.copyDiscord()).not.toThrow();
  });

  it("skips a featured project that does not exist", () => {
    render(<Home />, { wrapper: MemoryRouter });

    expect(
      screen
        .getAllByRole("link")
        .filter((a) => a.getAttribute("href")?.startsWith("/projects/"))
    ).toHaveLength(1);
  });

  it("leaves a block without a story unclickable", () => {
    render(<StackCluster />, { wrapper: MemoryRouter });

    expect(screen.queryByRole("button", { name: /with Rust/ })).toBeNull();
  });

  it("only cuts out the blocks that are actually in front", () => {
    let calls = 0;
    const spy = vi
      .spyOn(Element.prototype, "getBoundingClientRect")
      .mockImplementation(() => {
        const left = calls++ * 1000;
        return { left, right: left + 10, top: 0, bottom: 10 } as DOMRect;
      });
    render(<StackCluster />, { wrapper: MemoryRouter });

    fireEvent.click(screen.getByRole("button", { name: /with Redis/ }));

    expect(screen.getByRole("dialog", { name: "Redis" })).toBeTruthy();
    spy.mockRestore();
  });
});
