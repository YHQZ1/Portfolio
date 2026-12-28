import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Architecture, Project } from "../../data/projects";
import ArchitectureDiagram from "./ArchitectureDiagram";
import GitHubActivity from "./GitHubActivity";
import ProjectArchive from "./ProjectArchive";

afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(document, "elementFromPoint");
});

const architecture: Architecture = {
  stages: ["One", "Two"],
  nodes: [
    { id: "a", col: 0, row: 0, title: "A", icons: ["Go", "Nothing"] },
    { id: "b", col: 0, row: 1, title: "B", sub: "below", kind: "store" },
    { id: "c", col: 1, row: 1, title: "C", kind: "external" },
  ],
  edges: [
    { from: "a", to: "b" },
    { from: "b", to: "a" },
    { from: "a", to: "c" },
    { from: "b", to: "c" },
    { from: "a", to: "ghost" },
  ],
};

describe("ArchitectureDiagram", () => {
  it("reveals itself once it scrolls into view", () => {
    let notify: (entries: { isIntersecting: boolean }[]) => void = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: typeof notify) {
          notify = callback;
        }
        observe() {}
        disconnect = disconnect;
      }
    );
    const view = render(
      <ArchitectureDiagram architecture={architecture} title="Test" />
    );
    const node = screen.getByText("C").closest("div")!;

    act(() => notify([{ isIntersecting: false }]));
    expect(node.className).toContain("opacity-0");

    act(() => notify([{ isIntersecting: true }]));
    expect(node.className).toContain("opacity-100");
    view.unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});

const days = Array.from({ length: 160 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 0, 4 + i)).toISOString().slice(0, 10);
  return { date, count: i % 3, level: i % 3 };
});

describe("GitHubActivity", () => {
  const load = (contributions: unknown) =>
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: true, json: async () => ({ contributions }) }))
    );

  it("says so when the activity cannot be loaded", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: false, status: 500 }))
    );
    render(<GitHubActivity />);

    expect(await screen.findByText(/unavailable/)).toBeTruthy();
  });

  it("describes the day being hovered, focused, tapped or dragged", async () => {
    load(days);
    render(<GitHubActivity />);
    const cells = await screen.findAllByRole("button", {
      name: /contribution/,
    });
    const status = () =>
      document.querySelector("[aria-live]")!.textContent ?? "";
    const under = vi.fn();
    document.elementFromPoint = under;

    fireEvent.mouseEnter(cells[0]);
    expect(status()).toContain("No contributions");
    fireEvent.focus(cells[1]);
    expect(status()).toContain("1 contribution ·");
    fireEvent.click(cells[2]);
    expect(status()).toContain("2 contributions");

    const row = cells[0].closest(".touch-pan-y")!;
    under.mockReturnValue(cells[4]);
    fireEvent.pointerMove(row, { pointerType: "mouse" });
    expect(status()).toContain("2 contributions");
    fireEvent.pointerMove(row, { pointerType: "touch" });
    expect(status()).toContain("1 contribution ·");
    fireEvent.pointerMove(row, { pointerType: "touch" });
    under.mockReturnValue(row);
    fireEvent.pointerMove(row, { pointerType: "touch" });
    under.mockReturnValue(null);
    fireEvent.pointerMove(row, { pointerType: "touch" });
    expect(status()).toContain("1 contribution ·");
  });

  it("handles a range that starts midweek and ends on a Saturday", async () => {
    load(days.slice(2, 14));
    render(<GitHubActivity />);

    expect(
      await screen.findAllByRole("button", { name: /contribution/ })
    ).toHaveLength(12);
  });
});

describe("ProjectArchive with sparse data", () => {
  const project = {
    slug: "plain",
    title: "Plain",
    summary: "Short.",
    description: "Long.",
    tags: [],
    github: "https://example.com",
    stack: ["Go", "Nothing"],
  } as unknown as Project;

  it("skips what a project does not have", () => {
    render(
      <MemoryRouter>
        <ProjectArchive
          projects={[
            project,
            {
              ...project,
              slug: "live",
              title: "Live one",
              stack: undefined,
              live: "https://example.com/live",
              stat: { value: "1", label: "thing" },
            },
          ]}
        />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole("button", { name: "Live one" }));

    expect(screen.getByRole("link", { name: "Live" })).toBeTruthy();
    expect(screen.queryByText("Nothing")).toBeNull();
  });
});
