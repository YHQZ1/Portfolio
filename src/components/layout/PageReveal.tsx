import { useLayoutEffect, useRef, type ReactNode } from "react";

// Reveal each marked section once as it enters the viewport. Keep the wrapper
// free of transforms so fixed navigation and sticky elements retain their layout.
export default function PageReveal({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const container = root.current;
    if (!container || !("IntersectionObserver" in window) || !window.matchMedia)
      return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const elements = Array.from(
      container.querySelectorAll<HTMLElement>("[data-page-reveal]")
    );
    if (motion.matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const element = entry.target as HTMLElement;
          element.style.setProperty(
            "--reveal-delay",
            `${Math.min(order++, 3) * 60}ms`
          );
          element.dataset.revealState = "visible";
          observer.unobserve(element);
        }
      },
      { rootMargin: "0px 0px -32px 0px", threshold: 0 }
    );

    const revealOnFocus = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const element = target.closest<HTMLElement>("[data-page-reveal]");
      if (!element || !container.contains(element)) return;
      element.dataset.revealState = "visible";
      observer.unobserve(element);
    };

    const disableMotion = () => {
      if (!motion.matches) return;
      observer.disconnect();
      elements.forEach((element) => {
        delete element.dataset.revealState;
        element.style.removeProperty("--reveal-delay");
      });
    };

    elements.forEach((element) => {
      element.dataset.revealState = "pending";
      observer.observe(element);
    });
    container.addEventListener("focusin", revealOnFocus);
    motion.addEventListener("change", disableMotion);

    return () => {
      observer.disconnect();
      container.removeEventListener("focusin", revealOnFocus);
      motion.removeEventListener("change", disableMotion);
      elements.forEach((element) => {
        delete element.dataset.revealState;
        element.style.removeProperty("--reveal-delay");
      });
    };
  }, []);

  return (
    <div ref={root} style={{ display: "contents" }}>
      {children}
    </div>
  );
}
