import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { manualFrames, setMedia } from "../../test/helpers";
import FluidName from "./FluidName";
import ProjectDrawing from "./ProjectDrawing";
import StackCard from "./StackCard";
import StackCluster from "./StackCluster";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const rect = (x: number, y: number, width: number, height: number) =>
  ({
    x,
    y,
    width,
    height,
    left: x,
    top: y,
    right: x + width,
    bottom: y + height,
  }) as DOMRect;

const viewport = (width: number) =>
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    value: width,
  });

const inRouter = (ui: React.ReactNode) => render(ui, { wrapper: MemoryRouter });

describe("FluidName", () => {
  it("thickens letters near the pointer and lets them settle", () => {
    render(<FluidName />);
    const heading = screen.getByRole("heading", { level: 1 });
    const letter = heading.querySelector<HTMLElement>("[data-letter]")!;

    fireEvent.pointerMove(heading, { clientX: 0, clientY: 0 });
    expect(letter.style.fontWeight).toBe("600");

    fireEvent.pointerLeave(heading);
    expect(letter.style.fontWeight).toBe("");
  });
});

describe("ProjectDrawing", () => {
  it("draws nothing recognisable for an unknown project", () => {
    const { container } = render(<ProjectDrawing slug="unknown" />);

    expect(container.querySelector("path")).toBeNull();
  });
});

describe("StackCluster", () => {
  const open = (name: string) =>
    screen.getByRole("button", { name: `What I've done with ${name}` });

  it("lights the wires of the block under the pointer", () => {
    const { container } = inRouter(<StackCluster />);
    const lit = () => container.querySelectorAll("svg > g.text-fg").length;

    fireEvent.pointerEnter(open("Go"));
    expect(lit()).toBeGreaterThan(0);

    fireEvent.pointerLeave(open("Go"));
    expect(lit()).toBe(0);
  });

  it("opens a card for a block and returns focus when it closes", () => {
    const restore = setMedia("reduced-motion");
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
      rect(100, 100, 70, 80)
    );
    inRouter(<StackCluster />);

    fireEvent.keyDown(open("Redis"), { key: "a" });
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.keyDown(open("Redis"), { key: "Enter" });
    expect(screen.getByRole("dialog", { name: "Redis" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(document.activeElement).toBe(open("Redis"));

    fireEvent.click(open("Go"));
    fireEvent.keyDown(document, { key: "a" });
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.keyDown(open("Go"), { key: " " });
    expect(screen.getByRole("dialog", { name: "Go" })).toBeTruthy();
    restore();
  });
});

describe("StackCard", () => {
  const story = {
    why: "Because.",
    uses: [
      { slug: "kprobe", project: "kprobe", what: "Tracing" },
      { project: "Elsewhere", what: "Other" },
    ],
  };

  it("animates open, redraws on resize and animates closed once", () => {
    const frame = manualFrames();
    vi.spyOn(performance, "now").mockReturnValue(0);
    const onClose = vi.fn();
    viewport(400);

    inRouter(
      <StackCard
        name="Go"
        story={story}
        origin={rect(10, 10, 70, 80)}
        tall={40}
        inFront={[rect(0, 0, 70, 80)]}
        onClose={onClose}
      />
    );
    const dialog = screen.getByRole("dialog", { name: "Go" });

    act(() => frame(100));
    expect(dialog.style.visibility).toBe("");
    act(() => {
      viewport(1200);
      window.dispatchEvent(new Event("resize"));
    });
    act(() => frame(2000));

    const close = screen.getByRole("button", { name: "Close" });
    fireEvent.click(close);
    fireEvent.click(close);
    act(() => frame(500));
    expect(onClose).not.toHaveBeenCalled();
    act(() => frame(5000));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes at once if it never moved, and copes without a logo", () => {
    manualFrames();
    vi.spyOn(performance, "now").mockReturnValue(0);
    const frame = manualFrames();
    const onClose = vi.fn();

    inRouter(
      <StackCard
        name="Unknown"
        story={story}
        origin={rect(10, 10, 70, 80)}
        tall={40}
        inFront={[]}
        onClose={onClose}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    act(() => frame(0));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
