import type { ReactNode } from "react";

const range = (length: number) => Array.from({ length }, (_, i) => i);

function Flow({ d, seconds }: { d: string; seconds: number }) {
  return (
    <path
      d={d}
      pathLength="100"
      strokeWidth="2.5"
      strokeDasharray="14 200"
      className="streak stroke-(--accent)"
      style={{
        animationDuration: `${seconds}s`,
        ["--from" as string]: 14,
      }}
    />
  );
}

const SPANS = [
  { name: "POST /pay", x: 110, width: 470 },
  { name: "gateway", x: 130, width: 430 },
  { name: "db write", x: 190, width: 350 },
  { name: "disk sync", x: 230, width: 290 },
  { name: "page fault", x: 250, width: 220, cause: true },
  { name: "timeout", x: 540, width: 46, cause: true },
];

const Waterfall = () => (
  <>
    {[110, 230, 350, 470, 590].map((x) => (
      <path key={x} d={`M${x} 20V370`} strokeDasharray="2 8" opacity="0.4" />
    ))}
    {SPANS.map(({ name, x, width, cause }, row) => {
      const y = 50 + row * 56;
      const d = `M${x} ${y}h${width}`;

      return (
        <g key={name}>
          <text x="0" y={y + 4} className="fill-current text-xs" stroke="none">
            {name}
          </text>
          <path
            d={d}
            strokeWidth="18"
            className={cause ? "stroke-(--accent)" : ""}
            opacity={cause ? 0.5 : 0.18}
          />
          <Flow d={d} seconds={2.4 + row * 0.3} />
        </g>
      );
    })}
    <path d="M110 390H590" opacity="0.5" />
    <text x="110" y="408" className="fill-current text-xs" stroke="none">
      0 ms
    </text>
    <text
      x="590"
      y="408"
      textAnchor="end"
      className="fill-current text-xs"
      stroke="none"
    >
      1,000 ms
    </text>
  </>
);

const SELL = "#e5832a";

const BOOK = [
  ["101.20", "101.21", 60, 45],
  ["101.19", "101.22", 85, 70],
  ["101.18", "101.23", 110, 120],
  ["101.17", "101.24", 150, 135],
  ["101.16", "101.25", 135, 180],
  ["101.15", "101.26", 190, 165],
  ["101.14", "101.27", 215, 200],
] as const;

const REPLICAS = ["leader", "follower", "follower"];

const OrderBook = () => (
  <>
    <g className="text-xs">
      <text x="10" y="14" className="fill-current" stroke="none">
        BRASSOWL
      </text>
      <text
        x="262"
        y="14"
        textAnchor="end"
        className="fill-(--accent)"
        stroke="none"
      >
        Buyers
      </text>
      <text x="338" y="14" className="fill-(--sell)" stroke="none">
        Sellers
      </text>
    </g>
    {BOOK.map(([bid, ask, bought, sold], i) => {
      const y = 48 + i * 38;
      const best = i === 0;

      return (
        <g key={bid}>
          <path
            d={`M230 ${y}h-${bought}`}
            strokeWidth="26"
            className="stroke-(--accent)"
            opacity={best ? 0.65 : 0.24}
          />
          <path
            d={`M370 ${y}h${sold}`}
            strokeWidth="26"
            className="stroke-(--sell)"
            opacity={best ? 0.65 : 0.24}
          />
          <text
            x="266"
            y={y + 4}
            textAnchor="middle"
            className="fill-(--accent) font-mono text-xs"
            stroke="none"
          >
            {bid}
          </text>
          <text
            x="334"
            y={y + 4}
            textAnchor="middle"
            className="fill-(--sell) font-mono text-xs"
            stroke="none"
          >
            {ask}
          </text>
        </g>
      );
    })}
    <Flow d="M10 48H230" seconds={2.4} />
    <g style={{ ["--accent" as string]: SELL }}>
      <Flow d="M590 48H370" seconds={2.8} />
    </g>
    <path d="M10 324H590" opacity="0.5" />
    <path d="M100 372H500" strokeDasharray="3 5" />
    <Flow d="M100 372H500" seconds={3.2} />
    {REPLICAS.map((role, i) => {
      const x = 100 + i * 200;
      const leader = i === 0;

      return (
        <g key={x}>
          <circle
            cx={x}
            cy="372"
            r="7"
            className={leader ? "fill-(--accent)" : "fill-bg"}
          />
          <text
            x={x}
            y="400"
            textAnchor="middle"
            className={leader ? "fill-fg text-xs" : "fill-current text-xs"}
            stroke="none"
          >
            {role}
          </text>
        </g>
      );
    })}
  </>
);

const LAYERS = ["git push", "image", "running app", "your AWS account"];

const Stack = () => (
  <>
    {LAYERS.map((_, i) => LAYERS.length - 1 - i).map((layer) => {
      const y = 80 + layer * 84;
      const top = `M40 ${y}L210 ${y - 58}L380 ${y}L210 ${y + 58}Z`;
      const side = `M40 ${y}v20L210 ${y + 78}L380 ${y + 20}v-20`;
      const live = layer === 2;

      return (
        <g key={LAYERS[layer]} className={live ? "stroke-(--accent)" : ""}>
          <path d={side} className="fill-bg" />
          <path d={top} className="fill-bg" />
          {live && (
            <path
              d={top}
              className="fill-(--accent)"
              stroke="none"
              opacity="0.18"
            />
          )}
          <Flow
            d={`M40 ${y}L210 ${y + 58}L380 ${y}`}
            seconds={3 + layer * 0.4}
          />
          <path d={`M392 ${y}H430`} strokeDasharray="3 5" />
          <text
            x="442"
            y={y + 5}
            className={live ? "fill-fg text-sm" : "fill-current text-sm"}
            stroke="none"
          >
            {LAYERS[layer]}
          </text>
        </g>
      );
    })}
  </>
);

const Sorting = () => (
  <>
    {range(9).map((row) => {
      const category = (row * 5) % 3;
      const y = 40 + row * 40;
      const d = `M150 ${y}C290 ${y} 300 ${90 + category * 120} 440 ${90 + category * 120}`;

      return (
        <g key={row}>
          <path
            d={`M0 ${y}h${70 + ((row * 37) % 70)}`}
            strokeWidth="6"
            opacity="0.3"
          />
          <path d={d} opacity="0.35" />
          <Flow d={d} seconds={2.6 + ((row * 3) % 5) * 0.4} />
        </g>
      );
    })}
    {["I", "II", "III"].map((name, i) => (
      <g key={name}>
        <rect x="440" y={54 + i * 120} width="150" height="72" />
        <text
          x="515"
          y={96 + i * 120}
          textAnchor="middle"
          className="fill-current text-sm"
          stroke="none"
        >
          Category {name}
        </text>
      </g>
    ))}
  </>
);

const ART: Record<string, { accent: string; Art: () => ReactNode }> = {
  kprobe: { accent: "#f29f0f", Art: Waterfall },
  openbell: { accent: "#4c95f0", Art: OrderBook },
  provenance: { accent: "#468a4a", Art: Sorting },
  hatch: { accent: "#a78bfa", Art: Stack },
};

export default function HeroArt({
  slug,
  className = "",
}: {
  slug: string;
  className?: string;
}) {
  const art = ART[slug];
  if (!art) return null;

  return (
    <svg
      viewBox="-8 -8 616 424"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      className={`text-faint ${className}`}
      style={{ ["--accent" as string]: art.accent, ["--sell" as string]: SELL }}
    >
      <art.Art />
    </svg>
  );
}
