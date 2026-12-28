import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SoundProvider } from "../../../context/SoundContext";
import { ThemeProvider } from "../../../context/ThemeContext";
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
