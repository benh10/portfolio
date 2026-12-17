"use client";

import { CAP, layout, type Part } from "./glyphs";

// Palm Springs turquoise: the Connect easter egg's hint color.
export const TF_ACCENT = "#3fb8ae";
// The orange from Ben's Case Study deck (final design slide).
export const TF_ORANGE = "#f85a00";
// The yellow and blue panels from the same deck (HELLO, MID MOD).
export const TF_YELLOW = "#fda517";
export const TF_BLUE = "#006bb0";

/**
 * A word set in Ben's Case Study typeface. Each letter builds from its
 * parts: walls go up first, then struts, then roofs and floors slide on.
 * Change `key` to replay the build. `grid` draws the 2:5:2 letter boxes and
 * the cap, divider and base lines behind it.
 */
export function TypeWord({
  word,
  grid = false,
  build = true,
  stagger = 90,
  step = 70,
  missing = false,
  delay = 0,
  span = 0,
  className = "block h-auto w-full overflow-visible",
}: {
  word: string;
  grid?: boolean;
  build?: boolean;
  stagger?: number;
  step?: number;
  /** show letters the typeface doesn't have yet as empty dashed boxes */
  missing?: boolean;
  /** ms before the first part starts */
  delay?: number;
  /** minimum width in units, so rows or cells share one letter size */
  span?: number;
  className?: string;
}) {
  const { letters, gaps, width } = layout(word, missing);
  const pad = 12;
  return (
    <svg
      viewBox={`${-pad} ${-pad} ${Math.max(width, span, 1) + pad * 2} ${CAP + pad * 2}`}
      className={className}
      role="img"
      aria-label={word}
    >
      {grid && <Grid letters={letters} />}
      {gaps.map((g, i) => (
        <rect
          key={`gap${i}`}
          x={g.x + 1}
          y={1}
          width={g.width - 2}
          height={CAP - 2}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.3}
          strokeWidth={2}
          strokeDasharray="8 8"
        />
      ))}
      {letters.map(({ ch, x, glyph }, li) => {
        const order = [...glyph.parts].sort((a, b) => rank(a) - rank(b));
        return (
          <g key={li} transform={`translate(${x} 0)`} data-letter={ch}>
            {order.map((p, pi) => (
              <Piece
                key={pi}
                part={p}
                delay={
                  build ? `${delay + li * stagger + pi * step}ms` : undefined
                }
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

const rank = (p: Part) => (p.kind === "wall" ? 0 : p.kind === "strut" ? 1 : 2);

function Piece({ part, delay }: { part: Part; delay?: string }) {
  const built = delay !== undefined;
  const style = { animationDelay: delay } as React.CSSProperties;
  if (part.kind === "strut")
    return (
      <polygon
        className={built ? "tf-strut" : undefined}
        style={style}
        points={part.points.map((p) => p.join(",")).join(" ")}
        fill="currentColor"
      />
    );
  return (
    <rect
      className={
        built ? (part.kind === "wall" ? "tf-wall" : "tf-plane") : undefined
      }
      style={{ ...style, transformOrigin: `${part.x}px ${part.y + part.h}px` }}
      x={part.x}
      y={part.y}
      width={part.w}
      height={part.h}
      fill="currentColor"
      // parts that touch snap to the same pixel, so no hairline seam shows
      // where a post meets a roof (Ben: gap under the T's roof)
      shapeRendering="crispEdges"
    />
  );
}

/** Letter boxes, pole gutters (2:5:2) and the cap / divider / base lines. */
function Grid({ letters }: { letters: ReturnType<typeof layout>["letters"] }) {
  return (
    <g className="tf-grid" aria-hidden="true">
      {letters.map(({ x, glyph }, i) => {
        const w = glyph.width;
        const col = (w - 20) / 9; // 2 : 5 : 2 between the outer gutters
        const gutters = [0, 10 + 2 * col - 5, 10 + 7 * col - 5, w - 10];
        return (
          <g key={i} transform={`translate(${x} 0)`}>
            {gutters.map((gx, j) => (
              <rect
                key={j}
                x={gx}
                y={0}
                width={10}
                height={CAP}
                fill={TF_BLUE}
                opacity={0.22}
              />
            ))}
            <rect
              x={0}
              y={0}
              width={w}
              height={CAP}
              fill="none"
              stroke={TF_BLUE}
              strokeOpacity={0.5}
              strokeWidth={1.5}
            />
            {[80, 160].map((y) => (
              <line
                key={y}
                x1={0}
                x2={w}
                y1={y}
                y2={y}
                stroke={TF_BLUE}
                strokeOpacity={0.5}
                strokeWidth={1.5}
                strokeDasharray="6 6"
              />
            ))}
          </g>
        );
      })}
    </g>
  );
}
