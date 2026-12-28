import {
  act,
  render,
  renderHook,
  screen,
  fireEvent,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setMedia } from "../test/helpers";
import { ThemeProvider } from "./ThemeContext";
import { useSound } from "./useSound";
import { useTheme } from "./useTheme";

function Probe({ withOrigin = false }) {
  const { darkMode, toggleTheme } = useTheme();
  return (
    <button
      onClick={(event) =>
        toggleTheme(withOrigin ? event.currentTarget : undefined)
      }
    >
      {darkMode ? "dark" : "light"}
    </button>
  );
}

const renderTheme = (withOrigin?: boolean) => {
  localStorage.setItem("theme", "light");
  return render(
    <ThemeProvider>
      <Probe withOrigin={withOrigin} />
    </ThemeProvider>
  );
};

const flush = () => act(async () => {});

type Start = (apply: () => void) => unknown;

const stubTransitions = (start: Start) =>
  Object.defineProperty(document, "startViewTransition", {
    configurable: true,
    value: start,
  });

afterEach(() => {
  Reflect.deleteProperty(document, "startViewTransition");
  vi.useRealTimers();
});

describe("defaults without providers", () => {
  it("does nothing harmlessly", () => {
    const { result } = renderHook(() => ({
      sound: useSound(),
      theme: useTheme(),
    }));

    expect(() => {
      result.current.sound.toggle();
      result.current.sound.play("copy");
      result.current.theme.toggleTheme();
    }).not.toThrow();
  });
});

describe("theme reveal", () => {
  it("animates outwards from the button, then tidies up", async () => {
    vi.useFakeTimers();
    const animate = vi.fn();
    document.documentElement.animate = animate;
    stubTransitions((apply) => {
      apply();
      return {
        ready: Promise.resolve(),
        finished: Promise.resolve(),
        skipTransition: vi.fn(),
      };
    });
    renderTheme(true);

    fireEvent.click(screen.getByRole("button"));
    await flush();
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.getByRole("button").textContent).toBe("dark");
    expect(animate).toHaveBeenCalled();
  });

  it("applies the theme anyway if the browser never does", async () => {
    vi.useFakeTimers();
    const skipTransition = vi.fn();
    let late = () => {};
    stubTransitions((apply) => {
      late = apply;
      return {
        ready: Promise.reject(new Error("skipped")),
        finished: new Promise(() => {}),
        skipTransition,
      };
    });
    renderTheme();

    fireEvent.click(screen.getByRole("button"));
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    act(() => late());

    expect(screen.getByRole("button").textContent).toBe("dark");
    expect(skipTransition).toHaveBeenCalled();
  });

  it("skips a running reveal when toggled again", async () => {
    const skipTransition = vi.fn();
    const finishes: (() => void)[] = [];
    stubTransitions((apply) => {
      apply();
      return {
        ready: new Promise(() => {}),
        finished: new Promise<void>((done) => finishes.push(done)),
        skipTransition,
      };
    });
    renderTheme();

    fireEvent.click(screen.getByRole("button"));
    fireEvent.click(screen.getByRole("button"));
    await act(async () => finishes.forEach((finish) => finish()));

    expect(skipTransition).toHaveBeenCalledTimes(1);
  });

  it("swaps instantly when motion is reduced", () => {
    const restore = setMedia("reduced-motion");
    stubTransitions(vi.fn());
    renderTheme();

    fireEvent.click(screen.getByRole("button"));

    expect(screen.getByRole("button").textContent).toBe("dark");
    restore();
  });
});
