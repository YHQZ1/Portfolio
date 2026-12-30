import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import StackCluster from "../components/home/StackCluster";
import { SoundContext } from "../context/useSound";
import Contact from "../pages/Contact";
import { setMedia } from "./helpers";

const play = vi.fn();

const renderWithSound = (ui: React.ReactNode) =>
  render(
    <SoundContext.Provider value={{ enabled: true, toggle: vi.fn(), play }}>
      <MemoryRouter>{ui}</MemoryRouter>
    </SoundContext.Provider>
  );

afterEach(() => {
  play.mockReset();
  vi.unstubAllGlobals();
});

describe("sound cues", () => {
  it("sounds one cue when a tool card opens and another when it closes", () => {
    const restore = setMedia("reduced-motion");
    renderWithSound(<StackCluster />);

    fireEvent.click(screen.getByRole("button", { name: /with Go/ }));
    expect(play).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(play.mock.calls).toEqual([["open"], ["close"]]);
    restore();
  });

  it("sounds a failure when a message cannot be sent", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: false, status: 502 }))
    );
    renderWithSound(<Contact />);

    fireEvent.submit(
      screen.getByRole("button", { name: /send message/i }).closest("form")!
    );

    await screen.findByRole("alert");
    expect(play).toHaveBeenCalledWith("fail");
  });
});
