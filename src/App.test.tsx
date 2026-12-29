import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

const renderRoot = vi.fn();
vi.mock("react-dom/client", () => ({
  createRoot: () => ({ render: renderRoot }),
}));

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(() => new Promise(() => {}))
  );
});

describe("App", () => {
  it.each([
    ["/", /Hey, I'm Uttkarsh/],
    ["/projects", /Things I've built/],
    ["/stack", /What I build with/],
    ["/about", /Drawn to the parts/],
    ["/contact", /Have a role/],
    ["/projects/kprobe", /kprobe/],
    ["/nowhere", /404/],
  ])("routes %s to its page", (path, title) => {
    window.history.pushState({}, "", path);
    const { unmount } = render(<App />);

    expect(screen.getByRole("heading", { level: 1, name: title })).toBeTruthy();
    unmount();
  });

  it("mounts into the root element", async () => {
    await import("./main");

    expect(renderRoot).toHaveBeenCalledTimes(1);
  });
});
