import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ThemeProvider } from "../../context/ThemeContext";
import { projects } from "../../data/projects";
import ProjectArchive from "./ProjectArchive";

const project = projects.find((p) => p.category === "focused") ?? projects[0];

const renderArchive = () =>
  render(
    <ThemeProvider>
      <ProjectArchive projects={[project]} />
    </ThemeProvider>
  );

const row = () => screen.getByRole("button", { name: project.title });

describe("archive rows", () => {
  it("open and close on click", async () => {
    const user = userEvent.setup();
    renderArchive();

    await user.click(row());
    expect(row().getAttribute("aria-expanded")).toBe("true");

    await user.click(row());
    expect(row().getAttribute("aria-expanded")).toBe("false");
  });
});
