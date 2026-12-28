import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { getLogo } from "../../data/logos";
import { FEATURED_SKILLS } from "../../data/featured";
import { STACK_STORIES } from "../../data/stackStories";
import StackCard from "./StackCard";
import { useSound } from "../../context/useSound";

const W = 34;
const H = 17;
const SIZE = 1.05;

const point = (x: number, y: number, z = 0) =>
  `${(x - y) * W} ${(x + y) * H - z}`;

const face = (...corners: [number, number, number?][]) =>
  `M${corners.map((corner) => point(...corner)).join("L")}Z`;

const BLOCKS = [
  { x: 0, y: 0, h: 22, name: "Redis" },
  { x: 2, y: 0, h: 34, name: "Kafka" },
  { x: 0, y: 2, h: 28, name: "TypeScript" },
  { x: 4, y: 0, h: 24, name: "Kubernetes" },
  { x: 2, y: 2, h: 62, name: "Go" },
  { x: 0, y: 4, h: 18, name: "Docker" },
  { x: 4, y: 2, h: 34, name: "PostgreSQL" },
  { x: 2, y: 4, h: 24, name: "AWS" },
  { x: 4, y: 4, h: 20, name: "Rust" },
];

const mid = (x: number, y: number) => point(x + SIZE / 2, y + SIZE / 2);

const WIRES = [
  { ends: ["TypeScript", "Go"], through: [mid(0, 2), mid(2, 2)], seconds: 2.4 },
  { ends: ["Go", "Kafka"], through: [mid(2, 2), mid(2, 0)], seconds: 2 },
  {
    ends: ["Kafka", "PostgreSQL"],
    through: [mid(2, 0), mid(4, 0), mid(4, 2)],
    seconds: 4,
  },
  { ends: ["Go", "PostgreSQL"], through: [mid(2, 2), mid(4, 2)], seconds: 2.8 },
  { ends: ["AWS", "Go"], through: [mid(2, 4), mid(2, 2)], seconds: 3.2 },
  {
    ends: ["TypeScript", "Redis", "Kafka"],
    through: [mid(0, 2), mid(0, 0), mid(2, 0)],
    seconds: 4.6,
  },
  {
    ends: ["TypeScript", "Docker", "AWS"],
    through: [mid(0, 2), mid(0, 4), mid(2, 4)],
    seconds: 5,
  },
  {
    ends: ["AWS", "Rust", "PostgreSQL"],
    through: [mid(2, 4), mid(4, 4), mid(4, 2)],
    seconds: 4.4,
  },
].map((wire) => ({ ...wire, d: `M${wire.through.join("L")}` }));

const FLOOR = Array.from({ length: 9 }, (_, i) => i * 0.9 - 0.95)
  .flatMap((v) => [
    `M${point(v, -0.95)}L${point(v, 6.25)}`,
    `M${point(-0.95, v)}L${point(6.25, v)}`,
  ])
  .join("");

function Block({
  x,
  y,
  h,
  name,
  onActive,
  onOpen,
  open,
}: (typeof BLOCKS)[number] & {
  onActive: (name: string | null) => void;
  onOpen?: (block: SVGGElement) => void;
  open: boolean;
}) {
  const source = getLogo(name);
  const far = x + SIZE;
  const near = y + SIZE;
  const seams = Array.from(
    { length: Math.floor((h - 6) / 9) },
    (_, i) => (i + 1) * 9
  );

  return (
    <g
      className={`group outline-none ${onOpen ? "cursor-pointer" : ""} ${open ? "opacity-0" : ""}`}
      {...(onOpen && {
        role: "button",
        tabIndex: 0,
        "aria-label": `What I've done with ${name}`,
        onClick: (event: MouseEvent<SVGGElement>) =>
          onOpen(event.currentTarget),
        onKeyDown: (event: KeyboardEvent<SVGGElement>) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          onOpen(event.currentTarget);
        },
      })}
      onPointerEnter={() => onActive(name)}
      onPointerLeave={() => onActive(null)}
    >
      <g className="transition-colors duration-500 group-hover:text-fg group-focus-visible:text-fg">
        <g className="fill-face">
          <path
            d={face([x, y, h], [far, y, h], [far, near, h], [x, near, h])}
          />
          <path
            d={face([x, near, h], [far, near, h], [far, near], [x, near])}
          />
          <path d={face([far, y, h], [far, near, h], [far, near], [far, y])} />
        </g>
        {seams.map((z) => (
          <path
            key={z}
            opacity="0.5"
            d={`M${point(x, near, z)}L${point(far, near, z)}L${point(far, y, z)}`}
          />
        ))}
        {source && (
          <g
            stroke="none"
            transform={`matrix(${(W * SIZE) / 100} ${(H * SIZE) / 100} ${(-W * SIZE) / 100} ${(H * SIZE) / 100} ${point(x, y, h)})`}
          >
            <image
              href={source.logo}
              x="18"
              y="18"
              width="64"
              height="64"
              className="dark:hidden"
            />
            <image
              href={source.darkLogo ?? source.logo}
              x="18"
              y="18"
              width="64"
              height="64"
              className="hidden dark:block"
            />
          </g>
        )}
      </g>
    </g>
  );
}

const shapeOf = (name: string) => {
  const { h } = BLOCKS.find((block) => block.name === name)!;
  return { tall: h };
};

export default function StackCluster({
  className = "",
}: {
  className?: string;
}) {
  const [active, setActive] = useState<string | null>(null);
  const [opened, setOpened] = useState<{
    name: string;
    origin: DOMRect;
    inFront: DOMRect[];
  } | null>(null);
  const trigger = useRef<SVGGElement | null>(null);
  const { play } = useSound();

  const open = (name: string) => (block: SVGGElement) => {
    trigger.current = block;
    play("press");
    const origin = block.getBoundingClientRect();
    const inFront: DOMRect[] = [];
    let next = block.nextElementSibling as SVGGElement | null;
    while (next) {
      const box = next.getBoundingClientRect();
      const inTheWay =
        box.left < origin.right &&
        box.right > origin.left &&
        box.top < origin.bottom;
      if (inTheWay) inFront.push(box);
      next = next.nextElementSibling as SVGGElement | null;
    }
    setOpened({ name, origin, inFront });
  };
  const close = () => {
    setOpened(null);
    setActive(null);
    trigger.current?.focus({ preventScroll: true });
  };

  return (
    <figure className={className}>
      <svg
        viewBox="-184 -40 368 232"
        role="group"
        aria-label={`Stack: ${FEATURED_SKILLS.join(", ")}`}
        fill="none"
        stroke="currentColor"
        className="w-full overflow-visible text-faint"
      >
        <path d={FLOOR} opacity="0.16" />

        {WIRES.map(({ d, ends, seconds }) => (
          <g
            key={d}
            className={`transition-colors duration-300 ${
              active && ends.includes(active) ? "text-fg" : ""
            }`}
          >
            <path d={d} />
            {[
              { length: 36, opacity: 0.3 },
              { length: 12, opacity: 1 },
            ].map(({ length, opacity }) => (
              <path
                key={length}
                d={d}
                pathLength="100"
                opacity={opacity}
                strokeWidth="2.4"
                strokeLinecap="butt"
                strokeDasharray={`${length} 200`}
                className="streak stroke-fg"
                style={{
                  animationDuration: `${seconds}s`,
                  ["--from" as string]: length,
                }}
              />
            ))}
          </g>
        ))}

        {BLOCKS.map((block) => (
          <Block
            key={block.name}
            {...block}
            onActive={setActive}
            onOpen={STACK_STORIES[block.name] && open(block.name)}
            open={opened?.name === block.name}
          />
        ))}
      </svg>
      {opened && (
        <StackCard
          key={opened.name}
          name={opened.name}
          story={STACK_STORIES[opened.name]}
          origin={opened.origin}
          inFront={opened.inFront}
          {...shapeOf(opened.name)}
          onClose={close}
        />
      )}
      <figcaption className="mt-8 text-center text-sm leading-[1.8] text-muted lg:hidden">
        {FEATURED_SKILLS.join(" · ")}
      </figcaption>
    </figure>
  );
}
