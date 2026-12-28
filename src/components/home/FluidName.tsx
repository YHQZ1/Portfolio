import { useRef, type PointerEvent } from "react";

const WORDS = ["Hey, I'm", "Uttkarsh."];
const REACH = 140;

export default function FluidName() {
  const root = useRef<HTMLHeadingElement>(null);

  const letters = () =>
    root.current?.querySelectorAll<HTMLElement>("[data-letter]") ?? [];

  const swell = (event: PointerEvent) => {
    letters().forEach((letter) => {
      const box = letter.getBoundingClientRect();
      const distance = Math.hypot(
        event.clientX - (box.left + box.width / 2),
        event.clientY - (box.top + box.height / 2)
      );
      const pull = Math.max(0, 1 - distance / REACH);
      letter.style.fontWeight = String(Math.round(300 + pull * pull * 300));
    });
  };

  const settle = () =>
    letters().forEach((letter) => {
      letter.style.fontWeight = "";
    });

  return (
    <h1
      ref={root}
      aria-label={WORDS.join(" ")}
      onPointerMove={swell}
      onPointerLeave={settle}
      className="flex w-full cursor-default flex-col text-[17cqw] leading-none font-light tracking-[-0.055em] whitespace-nowrap text-fg md:flex-row md:gap-[0.24em] md:text-[min(13cqw,6rem,18svh)]"
    >
      {WORDS.map((word) => (
        <span key={word} aria-hidden="true" className="block">
          {[...word].map((character, index) => (
            <span
              key={index}
              data-letter
              className="inline-block transition-[font-weight] duration-500 ease-out"
            >
              {character === " " ? "\u00a0" : character}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}
