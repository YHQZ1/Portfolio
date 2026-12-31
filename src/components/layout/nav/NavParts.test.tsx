import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SoundProvider } from "../../../context/SoundContext";
import { ThemeProvider } from "../../../context/ThemeContext";
import { CONTACT_EMAIL } from "../../../data/site";
import Navbar from "./Navbar";

afterEach(() => vi.useRealTimers());

const setup = (path = "/") =>
  render(
    <SoundProvider>
      <ThemeProvider>
        <MemoryRouter initialEntries={[path]}>
          <Navbar />
        </MemoryRouter>
      </ThemeProvider>
    </SoundProvider>
  );

const button = (name: string | RegExp) => screen.getByRole("button", { name });

describe("Navbar controls", () => {
  it("switches theme and sound", () => {
    localStorage.setItem("theme", "light");
    setup("/projects/kprobe");

    fireEvent.click(screen.getAllByLabelText("Switch to dark theme")[0]);
    expect(screen.getAllByLabelText("Switch to light theme")).toHaveLength(2);

    fireEvent.click(screen.getAllByLabelText("Turn sound on")[0]);
    expect(screen.getAllByLabelText("Turn sound off")).toHaveLength(2);
  });

  it("animates the icons after a change, not on load", () => {
    localStorage.setItem("theme", "light");
    localStorage.setItem("sound", "on");
    const { container } = setup();
    expect(container.querySelector(".half-turn, .sound-bar")).toBeNull();

    fireEvent.click(screen.getAllByLabelText("Switch to dark theme")[0]);
    expect(container.querySelector(".half-turn")).toBeTruthy();

    fireEvent.click(screen.getAllByLabelText("Turn sound off")[0]);
    fireEvent.click(screen.getAllByLabelText("Turn sound on")[0]);
    expect(container.querySelector(".sound-bar")).toBeTruthy();
  });

  it("closes the menu and opens the booking panel", () => {
    const show = vi.fn();
    window.addEventListener("booking:open", show);
    setup();

    fireEvent.click(button("Connect"));
    fireEvent.click(screen.getByRole("menuitem", { name: /Book a call/ }));
    expect(screen.queryByRole("menu")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /menu/i }));
    fireEvent.click(screen.getByRole("link", { name: /Book a call/ }));
    expect(show).toHaveBeenCalledTimes(2);
    window.removeEventListener("booking:open", show);
  });

  it("opens the connect menu and closes it from outside or with escape", () => {
    vi.useFakeTimers();
    const writeText = vi.fn();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    setup();

    fireEvent.click(button("Connect"));
    const menu = screen.getByRole("menu");
    fireEvent.pointerDown(menu);
    fireEvent.keyDown(document, { key: "a" });
    expect(screen.getByRole("menu")).toBeTruthy();

    fireEvent.click(screen.getByRole("menuitem", { name: /Discord/ }));
    expect(writeText).toHaveBeenCalled();
    expect(screen.getByText("Copied!")).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    expect(screen.getByText("Copy handle")).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();

    fireEvent.click(button("Connect"));
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("copies the email address from both menus", () => {
    vi.useFakeTimers();
    const writeText = vi.fn();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    setup();

    fireEvent.click(button("Connect"));
    fireEvent.click(screen.getByRole("menuitem", { name: /Email/ }));
    expect(writeText).toHaveBeenCalledWith(CONTACT_EMAIL);
    expect(screen.getByText("Copied!")).toBeTruthy();
    fireEvent.click(screen.getByRole("menuitem", { name: /Discord/ }));
    expect(screen.getByText("Copy address")).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    expect(screen.getByText("Copy handle")).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });

    fireEvent.click(button("Open menu"));
    fireEvent.click(button("Email"));
    expect(button("Copied!")).toBeTruthy();
  });

  it("copies Discord from the phone menu", () => {
    vi.useFakeTimers();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn() },
    });
    setup();

    fireEvent.click(button("Open menu"));
    fireEvent.keyDown(document, { key: "a" });
    fireEvent.click(button("Discord"));
    expect(button("Copied!")).toBeTruthy();

    fireEvent.click(button("Close menu"));
    expect(screen.queryByRole("button", { name: "Copied!" })).toBeNull();
  });
});
