import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { manualFrames, setScroll } from "../../test/helpers";
import CommandPalette from "./CommandPalette";
import ScrollProgress from "./ScrollProgress";
import ScrollToTop from "./ScrollToTop";
import ScrollToTopButton from "./ScrollToTopButton";
import SectionIndex from "./SectionIndex";
import ShortcutHint from "./ShortcutHint";

afterEach(() => {
  setScroll(0);
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const sections = [
  { id: "one", label: "One" },
  { id: "two", label: "Two" },
  { id: "missing", label: "Missing" },
];

const press = (key: string, extra: KeyboardEventInit = {}) =>
  fireEvent.keyDown(window, { key, ...extra });

describe("CommandPalette", () => {
  const setup = () =>
    render(
      <>
        <div id="one" />
        <div id="two" />
        <CommandPalette commands={sections} />
      </>
    );

  it("opens with the shortcut and closes with escape or the backdrop", () => {
    setup();
    press("Enter");
    expect(screen.queryByRole("dialog")).toBeNull();

    press("k", { metaKey: true });
    fireEvent.click(screen.getByRole("dialog"));
    expect(screen.getByRole("dialog")).toBeTruthy();

    press("Escape");
    expect(screen.queryByRole("dialog")).toBeNull();

    press("k", { ctrlKey: true });
    fireEvent.click(screen.getByRole("dialog").parentElement!);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("moves through the results with the arrows and jumps with enter", () => {
    const scrolled = vi.spyOn(Element.prototype, "scrollIntoView");
    setup();
    press("k", { metaKey: true });

    press("ArrowUp");
    press("ArrowDown");
    press("ArrowDown");
    press("ArrowUp");
    press("ArrowDown");
    press("Enter");

    expect(scrolled.mock.instances.at(-1)).toBe(document.getElementById("two"));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("filters, and does nothing when nothing matches", () => {
    setup();
    press("k", { metaKey: true });
    const search = screen.getByLabelText("Search sections");

    fireEvent.change(search, { target: { value: "zzz" } });
    press("Enter");
    expect(screen.getByText("No matching section.")).toBeTruthy();

    fireEvent.change(search, { target: { value: "one" } });
    fireEvent.click(screen.getByRole("button", { name: "One" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("SectionIndex", () => {
  it("marks the section being read and scrolls to a chosen one", () => {
    const frame = manualFrames();
    const scrolled = vi.spyOn(Element.prototype, "scrollIntoView");
    const view = render(
      <>
        <div id="one" />
        <div id="two" />
        <SectionIndex sections={sections} />
      </>
    );
    act(() => frame(0));

    const second = screen.getByRole("button", { name: "Two" });
    expect(second.getAttribute("aria-current")).toBe("true");

    fireEvent.click(second);
    fireEvent.click(screen.getByRole("button", { name: "Missing" }));
    expect(scrolled).toHaveBeenCalled();
    view.unmount();
  });

  it("marks nothing before the first section is reached", () => {
    const frame = manualFrames();
    render(<SectionIndex sections={sections} />);
    act(() => frame(0));

    expect(
      screen.getByRole("button", { name: "One" }).getAttribute("aria-current")
    ).toBeNull();
  });
});

describe("scroll helpers", () => {
  it("shows the shortcut hint only while scrolling", () => {
    vi.useFakeTimers();
    render(<ShortcutHint />);
    const hint = screen.getByText(/to search/);

    act(() => setScroll(10));
    expect(hint.className).toContain("opacity-100");

    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(hint.className).toContain("opacity-0");
  });

  it("offers a way back up after scrolling down", () => {
    render(<ScrollToTopButton />);
    expect(screen.queryByRole("button")).toBeNull();

    act(() => setScroll(400));
    fireEvent.click(screen.getByRole("button", { name: "Scroll to top" }));

    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: "smooth",
    });
  });

  it("tracks how far down the page is", () => {
    const height = vi
      .spyOn(document.documentElement, "scrollHeight", "get")
      .mockReturnValue(window.innerHeight + 200);
    const { container } = render(<ScrollProgress />);
    const bar = container.firstElementChild as HTMLElement;

    act(() => setScroll(100));
    expect(bar.style.width).toBe("50%");

    height.mockReturnValue(0);
    act(() => setScroll(100));
    expect(bar.style.width).toBe("0%");
    height.mockRestore();
  });

  it("starts new pages at the top and restores old ones", () => {
    let navigate: ReturnType<typeof useNavigate>;
    function Probe() {
      navigate = useNavigate();
      return null;
    }
    const view = render(
      <MemoryRouter>
        <ScrollToTop />
        <Probe />
      </MemoryRouter>
    );
    const scrollTo = vi.mocked(window.scrollTo);
    scrollTo.mockClear();

    act(() => setScroll(250));
    act(() => void navigate("/next"));
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: "smooth" });

    act(() => void navigate(-1));
    expect(scrollTo).toHaveBeenLastCalledWith({
      top: 250,
      behavior: "instant",
    });

    scrollTo.mockClear();
    act(() => void navigate("/?same"));
    expect(scrollTo).not.toHaveBeenCalled();
    view.unmount();
  });
});
