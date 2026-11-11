import { MemoryRouter } from "react-router-dom";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Navbar from "./Navbar";
import { setSwarmActive } from "../../swarm/swarmActivity";

const renderNavbar = () =>
  render(
    <MemoryRouter>
      <Navbar />
    </MemoryRouter>
  );

describe("mobile menu", () => {
  it("opens, locks page scroll and closes with Escape", async () => {
    const user = userEvent.setup();
    renderNavbar();

    const toggle = screen.getByRole("button", { name: "Open menu" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");

    await user.click(toggle);

    expect(
      screen
        .getByRole("button", { name: "Close menu" })
        .getAttribute("aria-expanded")
    ).toBe("true");
    expect(document.body.style.overflow).toBe("hidden");

    await user.keyboard("{Escape}");

    expect(screen.getByRole("button", { name: "Open menu" })).toBeTruthy();
    expect(document.body.style.overflow).toBe("");
  });

  it("closes after choosing a page", async () => {
    const user = userEvent.setup();
    renderNavbar();

    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const links = screen.getAllByRole("link", { name: "About" });
    await user.click(links[links.length - 1]);

    expect(screen.getByRole("button", { name: "Open menu" })).toBeTruthy();
    expect(document.body.style.overflow).toBe("");
  });
});

describe("theme toggle during a swarm build", () => {
  const themeButtons = () =>
    screen.getAllByRole("button", { name: /Switch to (light|dark) theme/ });

  it("sits out while the swarm is on screen and comes back after", () => {
    renderNavbar();
    expect(themeButtons()[0].getAttribute("aria-disabled")).toBeNull();

    act(() => setSwarmActive(true));
    for (const button of themeButtons()) {
      expect(button.getAttribute("aria-disabled")).toBe("true");
      expect(button.getAttribute("title")).toBe(
        "Available once the page is built"
      );
    }

    act(() => setSwarmActive(false));
    for (const button of themeButtons()) {
      expect(button.getAttribute("aria-disabled")).toBeNull();
      expect(button.getAttribute("title")).toBeNull();
    }
  });
});
