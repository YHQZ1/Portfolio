import { useEffect, useRef, useState } from "react";

export interface Category {
  id: string;
  label: string;
}

// A section counts as current once its top passes under the navbar and this row.
const LINE = 160;

export default function CategoryNav({
  categories,
}: {
  categories: Category[];
}) {
  const [active, setActive] = useState(categories[0]?.id);
  const [line, setLine] = useState({ left: 0, width: 0 });
  const row = useRef<HTMLUListElement>(null);
  // Set while a click is scrolling the page, so the underline goes straight
  // to its target without stopping at every category on the way.
  const jumping = useRef(false);

  useEffect(() => {
    let settle: number | undefined;

    const update = () => {
      if (jumping.current) {
        // The jump is over once scrolling has been quiet for a moment.
        window.clearTimeout(settle);
        settle = window.setTimeout(release, 150);
        return;
      }
      let current = categories[0]?.id;
      for (const { id } of categories) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= LINE) current = id;
      }
      setActive(current);
    };
    const release = () => {
      jumping.current = false;
      window.clearTimeout(settle);
    };

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchstart", release, { passive: true });
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener("scroll", update);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchstart", release);
    };
  }, [categories]);

  useEffect(() => {
    const measure = () => {
      const button = row.current?.querySelector<HTMLElement>("[aria-current]");
      if (button)
        setLine({ left: button.offsetLeft, width: button.offsetWidth });
    };

    measure();
    void document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active, categories]);

  // Keep the current name in view when the row is wider than the screen.
  useEffect(() => {
    const list = row.current;
    const button = list?.querySelector<HTMLElement>("[aria-current]");
    if (!list || !button) return;
    list.scrollTo?.({
      left: button.offsetLeft - (list.clientWidth - button.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [active]);

  return (
    <nav
      aria-label="Categories"
      className="sticky top-16 z-30 border-b border-line bg-bg"
    >
      <ul
        ref={row}
        className="scrollbar-hide relative flex gap-7 overflow-x-auto"
      >
        {categories.map(({ id, label }) => (
          <li key={id} className="shrink-0">
            <button
              type="button"
              aria-current={active === id ? "true" : undefined}
              onClick={() => {
                jumping.current = active !== id;
                setActive(id);
                document
                  .getElementById(id)
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className={`cursor-pointer py-3.5 text-sm whitespace-nowrap transition-colors duration-500 ${active === id ? "text-fg" : "text-faint hover:text-fg"}`}
            >
              {label}
            </button>
          </li>
        ))}
        <li
          aria-hidden="true"
          style={{ translate: `${line.left}px`, width: line.width }}
          className="absolute bottom-0 left-0 h-px bg-fg transition-[translate,width] duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
        />
      </ul>
    </nav>
  );
}
