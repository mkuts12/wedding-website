import type { CSSProperties } from "react";
import type { Decor } from "./types.ts";

const LEAF_COLORS = ["#7d9a6f", "#94ad86", "#5f7d55", "#a9bd9a"];

type Point = [number, number];

// Quadratic Bézier point and tangent, used to hang leaves along a curved stem.
const bezier = ([p0, p1, p2]: Point[], t: number): Point => [
  (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t ** 2 * p2[0],
  (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t ** 2 * p2[1],
];

const tangentAngle = ([p0, p1, p2]: Point[], t: number): number => {
  const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
};

type BranchProps = { stem: Point[]; leafCount: number; leafSize: number; viewBox: string; className?: string; style?: CSSProperties };

const Branch = ({ stem, leafCount, leafSize, viewBox, className, style }: BranchProps) => {
  const leaves = Array.from({ length: leafCount }, (_, i) => {
    const t = 0.12 + (0.82 * i) / (leafCount - 1);
    const [x, y] = bezier(stem, t);
    const side = i % 2 === 0 ? 1 : -1;
    return { x, y, angle: tangentAngle(stem, t) + side * 48, color: LEAF_COLORS[i % LEAF_COLORS.length], scale: 1 - t * 0.35 };
  });
  const [tipX, tipY] = stem[2];
  return (
    <svg viewBox={viewBox} className={className} style={style} aria-hidden>
      <path d={`M${stem[0].join(" ")} Q${stem[1].join(" ")} ${stem[2].join(" ")}`} fill="none" stroke="#6b7f5e" strokeWidth="2" />
      {leaves.map(({ x, y, angle, color, scale }) => (
        <ellipse
          key={`${x}-${y}`}
          rx={leafSize * scale}
          ry={leafSize * scale * 0.38}
          fill={color}
          transform={`translate(${x} ${y}) rotate(${angle}) translate(${leafSize * scale} 0)`}
        />
      ))}
      <ellipse rx={leafSize * 0.6} ry={leafSize * 0.24} fill={LEAF_COLORS[2]} transform={`translate(${tipX} ${tipY}) rotate(${tangentAngle(stem, 1)})`} />
    </svg>
  );
};

const CORNER_STEM: Point[] = [[250, 10], [150, 40], [30, 230]];

const Backdrop = () => (
  <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
    <Branch
      stem={CORNER_STEM}
      leafCount={11}
      leafSize={22}
      viewBox="0 0 260 260"
      className="sway absolute -top-16 -right-10 w-[42vw] max-w-72 opacity-90"
    />
    <Branch
      stem={CORNER_STEM}
      leafCount={9}
      leafSize={20}
      viewBox="0 0 260 260"
      className="sway absolute -bottom-6 -left-6 w-[40vw] max-w-64 rotate-180 opacity-80"
      style={{ "--sway-origin": "bottom left" } as CSSProperties}
    />
  </div>
);

const SPRIG_STEM: Point[] = [[10, 14], [90, 2], [170, 14]];

const HeroBelowTitle = () => (
  <Branch stem={SPRIG_STEM} leafCount={8} leafSize={9} viewBox="0 -8 180 36" className="mx-auto mt-3 w-44" />
);

const Celebrate = () => <Branch stem={SPRIG_STEM} leafCount={6} leafSize={8} viewBox="0 -8 180 36" className="mx-auto w-32" />;

export const natureDecor: Decor = { Backdrop, HeroBelowTitle, Celebrate };
