import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import ErrorBoundary from "../components/layout/ErrorBoundary";
import Contact from "./Contact";
import ProjectDetail from "./ProjectDetail";
import Projects from "./Projects";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Contact extras", () => {
  it("copies the Discord handle and accepts the hidden field", () => {
    vi.useFakeTimers();
    const writeText = vi.fn();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    render(<Contact />, { wrapper: MemoryRouter });

    fireEvent.click(screen.getByRole("button", { name: /Discord/ }));
    expect(writeText).toHaveBeenCalled();
    expect(screen.getByText("Copied")).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    expect(screen.getByText("Copy handle")).toBeTruthy();

    const trap = screen.getByLabelText("Website") as HTMLInputElement;
    fireEvent.change(trap, { target: { value: "bot" } });
    expect(trap.value).toBe("bot");
  });
});

describe("returning from a project", () => {
  function Where() {
    return <p data-testid="where">{useLocation().pathname}</p>;
  }

  it("goes back in history when the visitor came from the list", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => {}))
    );
    render(
      <MemoryRouter
        initialEntries={[
          "/projects",
          { pathname: "/projects/kprobe", state: { fromProjects: true } },
        ]}
        initialIndex={1}
      >
        <Routes>
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:slug" element={<ProjectDetail />} />
        </Routes>
        <Where />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("link", { name: "Back to projects" }));

    expect(screen.getByTestId("where").textContent).toBe("/projects");
  });

  it("renders every selected project", () => {
    for (const slug of ["kprobe", "openbell", "provenance", "hatch"]) {
      const view = render(
        <MemoryRouter initialEntries={[`/projects/${slug}`]}>
          <Routes>
            <Route path="/projects/:slug" element={<ProjectDetail />} />
          </Routes>
        </MemoryRouter>
      );
      expect(screen.getByRole("heading", { level: 1 })).toBeTruthy();
      view.unmount();
    }
  });
});

describe("error screen", () => {
  it("reloads the page on request", () => {
    const reload = vi.fn();
    vi.stubGlobal("location", { ...window.location, reload });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const Broken = () => {
      throw new Error("boom");
    };

    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>
    );
    fireEvent.click(screen.getByRole("button", { name: "Reload page" }));

    expect(reload).toHaveBeenCalled();
  });
});
