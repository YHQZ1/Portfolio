import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { FiX } from "react-icons/fi";
import { getLogo } from "../../data/logos";
import type { StackStory } from "../../data/stackStories";
import ThemedImage from "../ui/ThemedImage";
import { prefersReducedMotion } from "../../lib/motion";
import { useSound } from "../../context/useSound";

interface StackCardProps {
  name: string;
  story: StackStory;
  origin: DOMRect;
  tall: number;
  inFront: DOMRect[];
  onClose: () => void;
}

const BOX = { drawnWidth: 71.4, edge: 50.5 };
const RISE = Math.cos(Math.PI / 6);

const OPEN_MS = 1500;
const CLOSE_MS = 1100;

const mix = (from: number, to: number, t: number) => from + (to - from) * t;

const stage = (t: number, start: number, end: number) => {
  const p = Math.min(1, Math.max(0, (t - start) / (end - start)));
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
};

const MIN_HEIGHT = 280;

const cardSize = (measured: number) => {
  const { innerWidth: vw, innerHeight: vh } = window;
  const width = vw < 560 ? vw - 32 : 500;

  return {
    width,
    height: Math.min(Math.max(measured + 2, MIN_HEIGHT), vh - 32),
  };
};

const FACES = ["front", "back", "right", "left", "top", "bottom"] as const;
type Face = (typeof FACES)[number];

const behind = ({ left, right, top, bottom, width }: DOMRect) => {
  const slope = width / 4;
  const middle = left + width / 2;
  const page = `M0 0H${window.innerWidth}V${window.innerHeight}H0Z`;
  const block = `M${middle} ${top}L${right} ${top + slope}V${bottom - slope}L${middle} ${bottom}L${left} ${bottom - slope}V${top + slope}Z`;

  return `path(evenodd, "${page}${block}")`;
};

const SEAMS =
  "repeating-linear-gradient(to top, transparent 0 calc(12.5% - 1px), var(--c-faint) calc(12.5% - 1px) 12.5%)";

function Path({ label, steps }: NonNullable<StackStory["path"]>) {
  const width = steps.length * 100;
  const line = `M50 6H${width - 50}`;

  return (
    <figure className="mt-6">
      <figcaption className="eyebrow">{label}</figcaption>
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${width} 12`}
        className="mt-3 w-full text-line-strong"
        fill="none"
        stroke="currentColor"
      >
        <path d={line} />
        <path
          d={line}
          pathLength="100"
          strokeWidth="2"
          strokeDasharray="18 200"
          className="streak stroke-fg"
          style={{
            animationDuration: "2.8s",
            ["--from" as string]: 18,
          }}
        />
        {steps.map((step, index) => (
          <circle
            key={step}
            cx={index * 100 + 50}
            cy="6"
            r="4"
            className="fill-face stroke-faint"
          />
        ))}
      </svg>
      <ol className="mt-1 flex text-center text-xs text-muted">
        {steps.map((step) => (
          <li key={step} className="flex-1">
            {step}
          </li>
        ))}
      </ol>
    </figure>
  );
}

export default function StackCard({
  name,
  story,
  origin,
  tall,
  inFront,
  onClose,
}: StackCardProps) {
  const anchor = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const faces = useRef<Partial<Record<Face, HTMLDivElement>>>({});
  const content = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const emblem = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const holes = useRef<(HTMLDivElement | null)[]>([]);
  const closeButton = useRef<HTMLButtonElement>(null);
  const progress = useRef(0);
  const frame = useRef(0);
  const closing = useRef(false);
  const logo = getLogo(name);
  const { play: sound } = useSound();

  const draw = useCallback(
    (t: number) => {
      progress.current = t;
      body.current!.style.width = `${cardSize(0).width - 2}px`;
      const card = cardSize(body.current!.offsetHeight);
      const scale = origin.width / BOX.drawnWidth;

      const lift = stage(t, 0, 0.3);
      const travel = stage(t, 0.2, 0.85);
      const grow = stage(t, 0.25, 0.8);
      const flatten = stage(t, 0.72, 0.96);
      const done = t >= 1;

      const x = mix(origin.x + origin.width / 2, window.innerWidth / 2, travel);
      const lifted = origin.y + origin.height / 2 - lift * 80 * scale;
      const y = mix(lifted, window.innerHeight / 2, travel);

      const width = mix(BOX.edge * scale, card.width, grow);
      const height = mix((tall / RISE) * scale, card.height, grow);
      const depth = mix(mix(BOX.edge * scale, 140, grow), 0, flatten);

      anchor.current!.style.transform = `translate(${x}px, ${y}px)`;
      box.current!.style.transform = done
        ? "none"
        : `rotateX(${mix(-30, 0, travel)}deg) rotateY(${mix(45, 360, travel)}deg)`;

      const shape: Record<Face, [number, number, string]> = {
        front: [width, height, `translateZ(${depth / 2}px)`],
        back: [width, height, `rotateY(180deg) translateZ(${depth / 2}px)`],
        right: [depth, height, `rotateY(90deg) translateZ(${width / 2}px)`],
        left: [depth, height, `rotateY(-90deg) translateZ(${width / 2}px)`],
        top: [width, depth, `rotateX(90deg) translateZ(${height / 2}px)`],
        bottom: [width, depth, `rotateX(-90deg) translateZ(${height / 2}px)`],
      };

      for (const face of FACES) {
        const element = faces.current[face]!;
        const [w, h, transform] = shape[face];
        element.style.width = `${w}px`;
        element.style.height = `${h}px`;
        element.style.left = `${-w / 2}px`;
        element.style.top = `${-h / 2}px`;
        element.style.transform = done ? "none" : transform;
        element.style.borderColor = done ? "var(--c-line)" : "var(--c-faint)";
        element.style.visibility = done && face !== "front" ? "hidden" : "";
        element.style.setProperty("--seams", String(0.5 * (1 - grow)));
      }

      content.current!.style.opacity = String(stage(t, 0.82, 1));
      emblem.current?.style.setProperty(
        "opacity",
        String(stage(t, 0.3, 0.55) * (1 - stage(t, 0.74, 0.86)))
      );
      backdrop.current!.style.opacity = String(stage(t, 0.15, 0.8));
      inFront.forEach((block, i) => {
        holes.current[i]!.style.clipPath = t < 0.36 ? behind(block) : "";
      });
    },
    [origin, tall, inFront]
  );

  const play = useCallback(
    (to: 0 | 1, duration: number, after?: () => void) => {
      cancelAnimationFrame(frame.current);

      if (prefersReducedMotion()) {
        draw(to);
        after?.();
        return;
      }

      const from = progress.current;
      const length = duration * Math.abs(to - from);
      const start = performance.now();

      const step = (now: number) => {
        const p = length ? Math.min(1, Math.max(0, (now - start) / length)) : 1;
        draw(mix(from, to, p));
        if (p < 1) frame.current = requestAnimationFrame(step);
        else after?.();
      };
      frame.current = requestAnimationFrame(step);
    },
    [draw]
  );

  useLayoutEffect(() => {
    draw(progress.current);
    play(1, OPEN_MS);

    const redraw = () => draw(progress.current);
    window.addEventListener("resize", redraw);
    return () => {
      cancelAnimationFrame(frame.current);
      window.removeEventListener("resize", redraw);
    };
  }, [draw, play]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    sound("close");
    play(0, CLOSE_MS, onClose);
  }, [play, onClose, sound]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    closeButton.current?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [close]);

  const setFace = (face: Face) => (element: HTMLDivElement | null) => {
    if (element) faces.current[face] = element;
  };

  return createPortal(
    <div className="fixed inset-0 z-[100]">
      <div
        ref={backdrop}
        onClick={close}
        className="absolute inset-0 bg-bg/80 backdrop-blur-sm"
      />
      {inFront.reduceRight(
        (inner, _, i) => (
          <div
            ref={(element) => {
              holes.current[i] = element;
            }}
            className="pointer-events-none absolute inset-0"
          >
            {inner}
          </div>
        ),
        <div
          ref={anchor}
          className="absolute top-0 left-0 [perspective-origin:0_0] [perspective:1600px]"
        >
          <div ref={box} className="[transform-style:preserve-3d]">
            {FACES.filter((face) => face !== "front").map((face) => (
              <div
                key={face}
                ref={setFace(face)}
                aria-hidden="true"
                className="pointer-events-none absolute border bg-face [backface-visibility:hidden]"
              >
                {face !== "top" && face !== "bottom" && (
                  <div
                    className="absolute inset-0 opacity-(--seams)"
                    style={{ backgroundImage: SEAMS }}
                  />
                )}
                {face === "top" && logo && (
                  <div className="absolute inset-[18%] rotate-90">
                    <ThemedImage
                      light={logo.logo}
                      dark={logo.darkLogo}
                      alt=""
                      className="size-full"
                      eager
                    />
                  </div>
                )}
              </div>
            ))}

            <div
              ref={setFace("front")}
              role="dialog"
              aria-modal="true"
              aria-label={name}
              className="pointer-events-auto absolute overflow-hidden border bg-face [backface-visibility:hidden]"
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-(--seams)"
                style={{ backgroundImage: SEAMS }}
              />
              {logo && (
                <div
                  ref={emblem}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  <ThemedImage
                    light={logo.logo}
                    dark={logo.darkLogo}
                    alt=""
                    className="aspect-square w-2/5"
                    eager
                  />
                </div>
              )}
              <div
                ref={content}
                className="relative h-full overflow-x-hidden overflow-y-auto"
              >
                <div ref={body} className="p-7 sm:p-9">
                  <div className="flex items-center gap-4">
                    {logo && (
                      <ThemedImage
                        light={logo.logo}
                        dark={logo.darkLogo}
                        alt=""
                        className="size-10"
                        eager
                      />
                    )}
                    <h2 className="text-3xl font-extralight tracking-tight text-fg">
                      {name}
                    </h2>
                    <button
                      ref={closeButton}
                      type="button"
                      onClick={close}
                      aria-label="Close"
                      className="ml-auto cursor-pointer p-2 text-muted transition-colors hover:text-fg"
                    >
                      <FiX />
                    </button>
                  </div>

                  <p className="mt-5 text-xl leading-normal font-light text-fg">
                    {story.why}
                  </p>

                  {story.tags && (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {story.tags.map((tag) => (
                        <li
                          key={tag}
                          className="border border-line-strong px-2.5 py-1 text-xs text-muted"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>
                  )}

                  {story.path && <Path {...story.path} />}

                  <ul className="mt-6">
                    {story.uses.map(({ slug, project, lead, what }) => {
                      const row = (
                        <>
                          <span className="w-24 shrink-0 text-fg">
                            {project}
                          </span>
                          <span className="text-muted transition-colors group-hover:text-fg">
                            {lead && (
                              <span className="font-medium text-fg">
                                {lead}{" "}
                              </span>
                            )}
                            {what}
                          </span>
                        </>
                      );
                      const layout = "flex gap-4 py-3 text-sm leading-[1.6]";

                      return (
                        <li key={project} className="border-t border-line">
                          {slug ? (
                            <Link
                              to={`/projects/${slug}`}
                              className={`group ${layout}`}
                            >
                              {row}
                            </Link>
                          ) : (
                            <div className={layout}>{row}</div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
