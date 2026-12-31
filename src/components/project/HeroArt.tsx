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

const ASKS = [
  ["101.45", 230],
  ["101.40", 180],
  ["101.35", 140],
  ["101.30", 95],
  ["101.25", 55],
] as const;

const BIDS = [
  ["101.15", 65],
  ["101.10", 100],
  ["101.05", 155],
  ["101.00", 190],
  ["100.95", 240],
] as const;

function Level({
  price,
  width,
  y,
  bid = false,
  best = false,
}: {
  price: string;
  width: number;
  y: number;
  bid?: boolean;
  best?: boolean;
}) {
  const d = bid ? `M250 ${y}h-${width}` : `M350 ${y}h${width}`;

  return (
    <g>
      <path
        d={d}
        strokeWidth="22"
        className={bid ? "stroke-(--accent)" : ""}
        opacity={best ? 0.55 : bid ? 0.25 : 0.16}
      />
      {best && (
        <Flow d={bid ? `M10 ${y}H250` : `M590 ${y}H350`} seconds={2.4} />
      )}
      <text
        x="300"
        y={y + 4}
        textAnchor="middle"
        className="fill-current font-mono text-xs"
        stroke="none"
      >
        {price}
      </text>
    </g>
  );
}

const OrderBook = () => (
  <>
    <text x="10" y="14" className="fill-current text-xs" stroke="none">
      bids
    </text>
    <text
      x="590"
      y="14"
      textAnchor="end"
      className="fill-current text-xs"
      stroke="none"
    >
      asks
    </text>
    {ASKS.map(([price, width], i) => (
      <Level
        key={price}
        price={price}
        width={width}
        y={40 + i * 32}
        best={i === ASKS.length - 1}
      />
    ))}
    <path d="M0 200H600M0 244H600" opacity="0.5" />
    <rect
      x="232"
      y="200"
      width="136"
      height="44"
      className="fill-(--accent)"
      stroke="none"
      opacity="0.16"
    />
    <text
      x="300"
      y="228"
      textAnchor="middle"
      className="fill-fg font-mono text-base"
      stroke="none"
    >
      101.20
    </text>
    <circle
      cx="216"
      cy="222"
      r="5"
      className="fill-(--accent) motion-safe:animate-pulse"
      stroke="none"
    />
    <text x="392" y="227" className="fill-current text-xs" stroke="none">
      matched
    </text>
    {BIDS.map(([price, width], i) => (
      <Level
        key={price}
        price={price}
        width={width}
        y={272 + i * 32}
        bid
        best={i === 0}
      />
    ))}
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
  esx: { accent: "#02a3e0", Art: OrderBook },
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
      style={{ ["--accent" as string]: art.accent }}
    >
      <art.Art />
    </svg>
  );
}
