import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { ThemeProvider } from "../../context/ThemeContext";
import { projects } from "../../data/projects";
import { setSwarmActive } from "../swarm/swarmActivity";
import ProjectArchive from "./ProjectArchive";

const project = projects.find((p) => p.category === "focused") ?? projects[0];

const renderArchive = () =>
  render(
    <ThemeProvider>
      <ProjectArchive projects={[project]} />
    </ThemeProvider>
  );

const row = () => screen.getByRole("button", { name: project.title });

afterEach(() => act(() => setSwarmActive(false)));

describe("archive rows during a swarm build", () => {
  it("open normally when no swarm is on screen", async () => {
    const user = userEvent.setup();
    renderArchive();

    await user.click(row());
    expect(row().getAttribute("aria-expanded")).toBe("true");
  });

  it("sit the build out, then open again once it is gone", async () => {
    const user = userEvent.setup();
    renderArchive();

    act(() => setSwarmActive(true));
    expect(row().getAttribute("aria-disabled")).toBe("true");
    expect(row().getAttribute("title")).toBe(
      "Available once the page is built"
    );
    await user.click(row());
    expect(row().getAttribute("aria-expanded")).toBe("false");

    act(() => setSwarmActive(false));
    expect(row().getAttribute("aria-disabled")).toBeNull();
    await user.click(row());
    expect(row().getAttribute("aria-expanded")).toBe("true");
  });
});
