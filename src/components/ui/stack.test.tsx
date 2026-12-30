import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SoundContext } from "../../context/useSound";
import CategoryNav from "./CategoryNav";
import StackSections from "./StackSections";

const categories = [
  { id: "one", label: "One" },
  { id: "two", label: "Two" },
];

const current = () =>
  screen
    .getAllByRole("button")
    .find((button) => button.hasAttribute("aria-current"))?.textContent;

function renderNav() {
  const tops: Record<string, number> = { one: 100, two: 900 };
  render(
    <>
      <CategoryNav categories={categories} />
      {categories.map(({ id }) => (
        <div
          key={id}
          id={id}
          ref={(element) => {
            if (element) {
              element.getBoundingClientRect = () =>
                ({ top: tops[id] }) as DOMRect;
            }
          }}
        />
      ))}
    </>
  );
  return tops;
}

afterEach(() => vi.useRealTimers());

describe("CategoryNav", () => {
  it("follows the section being read", () => {
    const tops = renderNav();
    expect(current()).toBe("One");

    tops.two = 120;
    fireEvent.scroll(window);
    expect(current()).toBe("Two");
  });

  it("holds the picked category until the jump settles", () => {
    vi.useFakeTimers();
    renderNav();

    fireEvent.click(screen.getByRole("button", { name: "Two" }));
    fireEvent.scroll(window);
    expect(current()).toBe("Two");

    act(() => void vi.advanceTimersByTime(200));
    fireEvent.scroll(window);
    expect(current()).toBe("One");
  });

  it("hands back control as soon as the person scrolls", () => {
    renderNav();

    fireEvent.click(screen.getByRole("button", { name: "Two" }));
    fireEvent.wheel(window);
    fireEvent.scroll(window);

    expect(current()).toBe("One");
  });

  it("keeps the current name in view in a row that can scroll", () => {
    const scrollTo = vi.fn();
    Element.prototype.scrollTo = scrollTo;
    renderNav();

    fireEvent.click(screen.getByRole("button", { name: "Two" }));

    expect(scrollTo).toHaveBeenCalled();
    Reflect.deleteProperty(Element.prototype, "scrollTo");
  });

  it("measures again once the fonts have loaded", async () => {
    const ready = Promise.resolve();
    Object.defineProperty(document, "fonts", {
      configurable: true,
      value: { ready },
    });
    renderNav();

    await act(() => ready);

    expect(current()).toBe("One");
    Reflect.deleteProperty(document, "fonts");
  });

  it("copes with no categories", () => {
    render(<CategoryNav categories={[]} />);
    fireEvent(window, new Event("resize"));

    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("StackSections", () => {
  const play = vi.fn();

  const renderSections = () =>
    render(
      <SoundContext.Provider value={{ enabled: true, toggle: vi.fn(), play }}>
        <StackSections
          groups={[
            {
              label: "Languages",
              items: [
                {
                  name: "Go",
                  logo: "go.svg",
                  level: "Intermediate",
                  since: "2026-03",
                  tags: ["Concurrency"],
                },
              ],
            },
          ]}
        />
      </SoundContext.Provider>
    );

  it("sounds a note for a mouse over a skill, not for a touch", () => {
    renderSections();
    const item = screen.getByRole("heading", { name: "Go" }).closest("li")!;

    fireEvent.pointerEnter(item, { pointerType: "touch" });
    expect(play).not.toHaveBeenCalled();

    fireEvent.pointerEnter(item, { pointerType: "mouse" });
    expect(play).toHaveBeenCalledWith("hover");
  });

  it("lets go of focus when the mouse leaves", () => {
    renderSections();
    const item = screen.getByRole("heading", { name: "Go" }).closest("li")!;

    item.focus();
    fireEvent.mouseLeave(item);

    expect(document.activeElement).not.toBe(item);
  });
});
