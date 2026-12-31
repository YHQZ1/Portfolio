import { useId } from "react";
import type {
  SystemDesign,
  SystemEdge,
  SystemNode,
} from "../../data/caseStudies";
import { getLogo } from "../../data/logos";

const W = 232;
const H = 92;
const GAP_X = 100;
const GAP_Y = 66;
const PAD = 20;
const HEAD = 24;
const ZONE = 14;

const left = (col: number) => PAD + col * (W + GAP_X);
const top = (row: number) => PAD + HEAD + row * (H + GAP_Y);

function route(from: SystemNode, to: SystemNode, edge: SystemEdge) {
  const { shift = 0, startDy = 0, endDy = 0 } = edge;

  if (from.col === to.col) {
    const x = left(from.col) + W / 2;
    const down = to.row > from.row;
    const y1 = top(from.row) + (down ? H : 0);
    const y2 = top(to.row) + (down ? 0 : H);
    return { d: `M${x} ${y1}V${y2}`, x, y: (y1 + y2) / 2 };
  }

  const forward = to.col > from.col;
  const x1 = left(from.col) + (forward ? W : 0);
  const x2 = left(to.col) + (forward ? 0 : W);
  const y1 = top(from.row) + H / 2 + startDy;
  const y2 = top(to.row) + H / 2 + endDy;

  if (from.row === to.row && startDy === endDy) {
    return { d: `M${x1} ${y1}H${x2}`, x: (x1 + x2) / 2, y: y1 };
  }

  const bend = x2 + ((forward ? -1 : 1) * GAP_X) / 2 + shift;
  return {
    d: `M${x1} ${y1}H${bend}V${y2}H${x2}`,
    x: bend,
    y: (y1 + y2) / 2,
  };
}

function Node({ node }: { node: SystemNode }) {
  const x = left(node.col);
  const y = top(node.row);
  const logo = node.icon ? getLogo(node.icon) : undefined;
  const textX = x + (logo ? 50 : 16);
  const icon = { x: x + 16, y: y + H / 2 - 11, width: 22, height: 22 };

  return (
    <g className="group">
      <rect
        x={x}
        y={y}
        width={W}
        height={H}
        strokeDasharray={node.external ? "4 4" : undefined}
        className={`stroke-line-strong transition-colors duration-300 group-hover:stroke-fg/60 ${node.external ? "fill-bg" : "fill-surface"}`}
      />
      {logo && (
        <>
          <image
            href={logo.logo}
            {...icon}
            className={logo.darkLogo ? "dark:hidden" : undefined}
          />
          {logo.darkLogo && (
            <image
              href={logo.darkLogo}
              {...icon}
              className="hidden dark:block"
            />
          )}
        </>
      )}
      <text x={textX} y={y + 30} className="fill-fg text-[14.5px] font-medium">
        {node.title}
      </text>
      {node.lines.map((line, index) => (
        <text
          key={line}
          x={textX}
          y={y + 52 + index * 17}
          className="fill-muted text-[11.5px]"
        >
          {line}
        </text>
      ))}
    </g>
  );
}

export default function SystemDiagram({
  system,
  title,
  label = "system design",
}: {
  system: SystemDesign;
  title: string;
  label?: string;
}) {
  const marker = useId();
  const { zones, nodes, edges } = system;
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const cols = Math.max(...nodes.map((node) => node.col)) + 1;
  const rows = Math.max(...nodes.map((node) => node.row)) + 1;
  const width = PAD * 2 + cols * W + (cols - 1) * GAP_X;
  const height = top(rows - 1) + H + PAD;
  const routes = edges.flatMap((edge) => {
    const from = byId.get(edge.from);
    const to = byId.get(edge.to);
    return from && to ? [{ edge, ...route(from, to, edge) }] : [];
  });

  return (
    <svg
      role="img"
      aria-label={`${title} ${label} diagram`}
      viewBox={`0 0 ${width} ${height}`}
      className="mx-auto block w-full min-w-[60rem]"
      style={{ maxWidth: width * 1.15 }}
    >
      <defs>
        <marker
          id={marker}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M1 1.5L8 5L1 8.5" fill="none" className="stroke-muted" />
        </marker>
      </defs>

      {zones.map((zone) => {
        const x = left(zone.col) - ZONE;
        const y = top(zone.row) - HEAD - 10;

        return (
          <g key={zone.label}>
            <rect
              x={x}
              y={y}
              width={W + ZONE * 2}
              height={zone.rows * (H + GAP_Y) - GAP_Y + HEAD + 20}
              className="fill-none stroke-line"
            />
            <text
              x={x + ZONE}
              y={y + 19}
              className="fill-faint text-[10.5px] tracking-[0.16em] uppercase"
            >
              {zone.label}
            </text>
          </g>
        );
      })}

      {routes.map(({ edge, d }) => (
        <g key={`${edge.from}-${edge.to}`} fill="none">
          <path
            d={d}
            className="stroke-line-strong"
            markerEnd={`url(#${marker})`}
            markerStart={edge.both ? `url(#${marker})` : undefined}
          />
          <path d={d} className="edge-flow stroke-faint" />
        </g>
      ))}

      {nodes.map((node) => (
        <Node key={node.id} node={node} />
      ))}

      {routes.map(({ edge, x, y }) => {
        const size = edge.label.length * 6.2 + 10;

        return (
          <g key={`${edge.from}-${edge.to}`}>
            <rect
              x={x - size / 2}
              y={y - 8}
              width={size}
              height={16}
              className="fill-bg"
            />
            <text
              x={x}
              y={y + 3.5}
              textAnchor="middle"
              className="fill-muted text-[10.5px]"
            >
              {edge.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
