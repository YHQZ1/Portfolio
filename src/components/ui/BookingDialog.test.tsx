import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeContext } from "../../context/useTheme";
import { BOOKING_URL, openBooking } from "../../lib/booking";
import BookingDialog from "./BookingDialog";

const cal = vi.hoisted(() => ({ getCalApi: vi.fn() }));
vi.mock("@calcom/embed-react", () => cal);

const api = vi.fn();

beforeEach(() => {
  api.mockReset();
  cal.getCalApi.mockReset().mockResolvedValue(api);
});

const renderDialog = (darkMode = true) =>
  render(
    <ThemeContext.Provider value={{ darkMode, toggleTheme: vi.fn() }}>
      <a href={BOOKING_URL} onClick={openBooking}>
        Book
      </a>
      <BookingDialog />
    </ThemeContext.Provider>
  );

const open = () => fireEvent.click(screen.getByRole("link", { name: "Book" }));

const emit = (action: string) =>
  act(() => {
    const call = api.mock.calls.find(
      ([name, options]) => name === "on" && options.action === action
    )!;
    call[1].callback();
  });

describe("BookingDialog", () => {
  it("leaves modified clicks to the browser", () => {
    renderDialog();

    for (const extra of [
      { button: 1 },
      { metaKey: true },
      { ctrlKey: true },
      { shiftKey: true },
      { altKey: true },
    ]) {
      expect(fireEvent.click(screen.getByRole("link"), extra)).toBe(true);
    }
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("shows the themed calendar once it is ready", async () => {
    renderDialog(false);
    open();

    expect(screen.getByRole("status").textContent).toContain("Loading");
    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        "inline",
        expect.objectContaining({
          config: { layout: "month_view", theme: "light" },
        })
      )
    );
    emit("linkReady");

    expect(screen.queryByRole("status")).toBeNull();
  });

  it("says so when the calendar cannot load", async () => {
    const script = document.createElement("script");
    script.src = "https://app.cal.com/embed/embed.js";
    document.head.append(script);
    renderDialog();
    open();
    await vi.waitFor(() => expect(api).toHaveBeenCalled());

    emit("linkFailed");
    act(() => void script.dispatchEvent(new Event("error")));

    expect(screen.getByRole("status").textContent).toContain("didn't load");
    script.remove();
  });

  it("handles the embed failing to import", async () => {
    cal.getCalApi.mockRejectedValue(new Error("offline"));
    renderDialog();
    open();

    expect(await screen.findByText(/didn't load/)).toBeTruthy();
  });

  it("closes from the button, the backdrop and escape", async () => {
    renderDialog();

    open();
    fireEvent.click(screen.getByRole("dialog"));
    fireEvent.keyDown(document, { key: "a" });
    expect(screen.getByRole("dialog")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    open();
    fireEvent.click(screen.getByRole("dialog").parentElement!);
    expect(screen.queryByRole("dialog")).toBeNull();

    open();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).toBe("");
  });
});
