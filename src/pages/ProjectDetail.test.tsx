import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { SoundProvider } from "../context/SoundContext";
import { ThemeProvider } from "../context/ThemeContext";
import { projects } from "../data/projects";
import ProjectDetail from "./ProjectDetail";
import HeroArt from "../components/project/HeroArt";
import SystemDiagram from "../components/project/SystemDiagram";
import { caseStudies } from "../data/caseStudies";

const open = (slug: string) =>
  render(
    <SoundProvider>
      <ThemeProvider>
        <MemoryRouter initialEntries={[`/projects/${slug}`]}>
          <Routes>
            <Route path="/projects/:slug" element={<ProjectDetail />} />
          </Routes>
        </MemoryRouter>
      </ThemeProvider>
    </SoundProvider>
  );

const slugs = Object.keys(caseStudies);

describe("project page", () => {
  it("covers each selected project from problem to flow", () => {
    for (const slug of slugs) {
      const { unmount } = open(slug);

      for (const name of [
        "The problem",
        caseStudies[slug].measured ? "Results" : "Targets",
        "System design",
        "Tech stack",
        "Decisions",
        "How it works",
      ]) {
        expect(screen.getByRole("region", { name }), slug).toBeTruthy();
      }
      expect(
        screen.getByRole("img", { name: /system design diagram/ })
      ).toBeTruthy();
      expect(screen.getByText("Offline for now")).toBeTruthy();
      unmount();
    }
  });

  it("links to a live demo once there is one", () => {
    const project = projects.find((p) => p.slug === "kprobe")!;
    project.live = "https://example.com";
    open("kprobe");

    expect(screen.getByRole("link", { name: "Live site" })).toBeTruthy();
    project.live = null;
  });

  it("goes back to the list it came from", () => {
    open("kprobe");
    fireEvent.click(screen.getByRole("link", { name: "Back to projects" }));

    expect(screen.queryByRole("region", { name: "Targets" })).toBeNull();
  });

  it("has no page for an unknown project", () => {
    open("nothing");

    expect(screen.queryByRole("region", { name: "Targets" })).toBeNull();
  });

  it("draws nothing for a project without artwork", () => {
    const { container } = render(<HeroArt slug="none" />);
    expect(container.innerHTML).toBe("");
  });

  it("leaves out edges and logos that do not resolve", () => {
    const { container } = render(
      <SystemDiagram
        title="Test"
        system={{
          zones: [],
          nodes: [
            { id: "a", col: 0, row: 0, title: "A", lines: [], icon: "Nope" },
            { id: "b", col: 0, row: 1, title: "B", lines: [] },
            { id: "c", col: 1, row: 0, title: "C", lines: [] },
          ],
          edges: [
            { from: "a", to: "b", label: "down" },
            { from: "a", to: "ghost", label: "lost" },
            { from: "c", to: "b", label: "back" },
          ],
          note: "",
        }}
      />
    );

    expect(screen.getByText("down")).toBeTruthy();
    expect(screen.queryByText("lost")).toBeNull();
    expect(container.querySelector("image")).toBeNull();
  });
});
