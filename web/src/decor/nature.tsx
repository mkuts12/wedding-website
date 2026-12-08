import type { CSSProperties } from "react";
import type { Decor } from "./types.ts";

// Deterministic pseudo-random in [0, 1), so the meadow looks the same on every render.
const rand = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const swayStyle = (i: number) => ({ animationDelay: `${-rand(i + 100) * 4}s` }) as CSSProperties;

type StemProps = { x: number; y: number; h: number; s: number; i: number };

const Stem = ({ x, y, h, i }: StemProps) => (
  <path d={`M${x} ${y} q${(rand(i) - 0.5) * 8} ${-h / 2} ${(rand(i + 1) - 0.5) * 6} ${-h}`} stroke="#5d7a4a" strokeWidth="1.4" fill="none" />
);

const tip = ({ x, y, h, i }: StemProps): [number, number] => [x + (rand(i + 1) - 0.5) * 6, y - h];

// Kalanit: red petals around a dark center.
const Anemone = (p: StemProps) => {
  const [cx, cy] = tip(p);
  return (
    <g className="stem-sway" style={swayStyle(p.i)}>
      <Stem {...p} />
      {Array.from({ length: 6 }, (_, k) => (
        <ellipse
          key={k}
          rx={4.6 * p.s}
          ry={3 * p.s}
          fill={k % 2 ? "#c4302a" : "#dc4434"}
          transform={`translate(${cx} ${cy}) rotate(${k * 60}) translate(${3.6 * p.s} 0)`}
        />
      ))}
      <circle cx={cx} cy={cy} r={2.3 * p.s} fill="#2b2230" />
    </g>
  );
};

const Lupine = (p: StemProps) => {
  const [cx, cy] = tip(p);
  return (
    <g className="stem-sway" style={swayStyle(p.i)}>
      <Stem {...p} />
      {Array.from({ length: 7 }, (_, k) => (
        <circle key={k} cx={cx + (k % 2 ? 1.6 : -1.6) * p.s} cy={cy + k * 3.2 * p.s} r={(1.4 + k * 0.28) * p.s} fill={k % 2 ? "#8a6fbf" : "#a993d6"} />
      ))}
    </g>
  );
};

const Daisy = (p: StemProps) => {
  const [cx, cy] = tip(p);
  return (
    <g className="stem-sway" style={swayStyle(p.i)}>
      <Stem {...p} />
      {Array.from({ length: 10 }, (_, k) => (
        <ellipse key={k} rx={3.4 * p.s} ry={1.2 * p.s} fill="#fffdf7" transform={`translate(${cx} ${cy}) rotate(${k * 36}) translate(${3 * p.s} 0)`} />
      ))}
      <circle cx={cx} cy={cy} r={1.9 * p.s} fill="#f0b73c" />
    </g>
  );
};

const Grass = ({ x, y, h, i }: StemProps) => (
  <path
    className="stem-sway"
    style={swayStyle(i)}
    d={`M${x} ${y} q${(rand(i) - 0.3) * 10} ${-h * 0.6} ${(rand(i + 2) - 0.5) * 14} ${-h}`}
    stroke={rand(i + 3) > 0.5 ? "#6f8f5c" : "#86a56f"}
    strokeWidth="1.6"
    strokeLinecap="round"
    fill="none"
  />
);

const FLOWERS = [Anemone, Anemone, Lupine, Daisy, Grass, Grass];

type MeadowProps = { width: number; y: number; count: number; minH: number; maxH: number; scale: number; seed: number };

const Meadow = ({ width, y, count, minH, maxH, scale, seed }: MeadowProps) => (
  <g>
    {Array.from({ length: count }, (_, n) => {
      const i = seed + n * 7;
      const Flower = FLOWERS[Math.floor(rand(i + 5) * FLOWERS.length)];
      const x = ((n + rand(i + 6) * 0.8) / count) * width;
      return <Flower key={n} x={x} y={y} h={minH + rand(i + 4) * (maxH - minH)} s={scale} i={i} />;
    })}
  </g>
);

// Soft, painted edges on the hills.
const Watercolor = ({ id }: { id: string }) => (
  <filter id={id}>
    <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" />
    <feDisplacementMap in="SourceGraphic" scale="5" />
  </filter>
);

const Hills = ({ width, top, filter }: { width: number; top: number; filter: string }) => {
  const w = width;
  return (
    <g filter={`url(#${filter})`}>
      <path d={`M0 ${top + 18} C${w * 0.25} ${top - 6} ${w * 0.45} ${top + 4} ${w * 0.6} ${top + 10} S${w * 0.9} ${top - 8} ${w} ${top + 6} V999 H0Z`} fill="#c3d1b0" />
      <path d={`M0 ${top + 30} C${w * 0.2} ${top + 18} ${w * 0.35} ${top + 26} ${w * 0.55} ${top + 34} S${w * 0.85} ${top + 16} ${w} ${top + 28} V999 H0Z`} fill="#9fb789" />
      <path d={`M0 ${top + 48} C${w * 0.3} ${top + 36} ${w * 0.5} ${top + 54} ${w * 0.75} ${top + 44} S${w * 0.95} ${top + 40} ${w} ${top + 46} V999 H0Z`} fill="#7c9b66" />
    </g>
  );
};

const Bird = ({ x, y, s, delay }: { x: number; y: number; s: number; delay: string }) => (
  <path
    className="glide"
    style={{ animationDelay: delay }}
    d={`M${x} ${y} q${3 * s} ${-3 * s} ${6 * s} 0 q${3 * s} ${-3 * s} ${6 * s} 0`}
    stroke="#3b4637"
    strokeWidth="1.2"
    fill="none"
    strokeLinecap="round"
  />
);

const ARCH = "M0 240 V112 A150 112 0 0 1 300 112 V240 Z";

const ArchScene = () => (
  <svg viewBox="-8 -8 316 256" className="mx-auto mb-8 w-60 drop-shadow-sm sm:w-72" aria-hidden>
    <defs>
      <clipPath id="arch-clip">
        <path d={ARCH} />
      </clipPath>
      <linearGradient id="arch-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#cfe0e6" />
        <stop offset="0.65" stopColor="#fbe6c8" />
      </linearGradient>
      <Watercolor id="arch-paint" />
    </defs>
    <g clipPath="url(#arch-clip)">
      <rect x="-10" y="-10" width="320" height="260" fill="url(#arch-sky)" />
      <circle cx="205" cy="128" r="46" fill="#f8d48a" opacity="0.35" />
      <circle cx="205" cy="128" r="26" fill="#f5c262" />
      <Bird x={70} y={70} s={1.3} delay="0s" />
      <Bird x={96} y={84} s={1} delay="-1.5s" />
      <Bird x={58} y={92} s={0.8} delay="-0.7s" />
      <Hills width={300} top={142} filter="arch-paint" />
      <Meadow width={300} y={232} count={24} minH={12} maxH={34} scale={0.8} seed={1} />
      <Meadow width={300} y={246} count={22} minH={26} maxH={60} scale={1.25} seed={50} />
    </g>
    <path d={ARCH} fill="none" stroke="#4a6b3a" strokeWidth="1.6" />
    <path d="M-6 246 V112 A156 118 0 0 1 306 112 V246 Z" fill="none" stroke="#4a6b3a" strokeWidth="0.6" opacity="0.6" />
  </svg>
);

const petals = Array.from({ length: 9 }, (_, i) => ({
  left: `${rand(i + 40) * 100}%`,
  size: 12 + rand(i + 41) * 10,
  duration: `${16 + rand(i + 42) * 14}s`,
  delay: `${-rand(i + 43) * 30}s`,
  color: rand(i + 44) > 0.4 ? "#f7d9dc" : "#fff6f0",
}));

const Backdrop = () => (
  <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
    {petals.map(({ left, size, duration, delay, color }) => (
      <svg
        key={left}
        viewBox="-6 -4 12 8"
        width={size}
        height={size}
        className="petal absolute -top-6"
        style={{ left, animationDuration: duration, animationDelay: delay }}
      >
        <path d="M-5 0 Q0 -4 5 0 Q0 4 -5 0Z" fill={color} stroke="#e8b9bf" strokeWidth="0.4" />
      </svg>
    ))}
  </div>
);

const Divider = () => (
  <svg viewBox="0 0 200 24" className="mx-auto mt-4 w-48" aria-hidden>
    <path d="M10 12 H82 M118 12 H190" stroke="#4a6b3a" strokeWidth="0.8" />
    <circle cx="10" cy="12" r="1.5" fill="#4a6b3a" />
    <circle cx="190" cy="12" r="1.5" fill="#4a6b3a" />
    {Array.from({ length: 6 }, (_, k) => (
      <ellipse key={k} rx="5.5" ry="3.6" fill={k % 2 ? "#c4302a" : "#dc4434"} transform={`translate(100 12) rotate(${k * 60}) translate(4.4 0)`} />
    ))}
    <circle cx="100" cy="12" r="2.8" fill="#2b2230" />
  </svg>
);

const Footer = () => (
  <footer className="mt-16" aria-hidden>
    <svg viewBox="0 0 800 150" preserveAspectRatio="xMidYMax slice" className="block h-36 w-full sm:h-44">
      <defs>
        <Watercolor id="meadow-paint" />
      </defs>
      <Hills width={800} top={56} filter="meadow-paint" />
      <Meadow width={800} y={152} count={70} minH={20} maxH={58} scale={1.15} seed={300} />
    </svg>
  </footer>
);

// An anemone that opens when the guest says yes.
const Celebrate = () => (
  <svg viewBox="-20 -20 40 40" className="mx-auto w-14" aria-hidden>
    {Array.from({ length: 6 }, (_, k) => (
      <g key={k} transform={`rotate(${k * 60})`}>
        <ellipse className="bloom" style={{ animationDelay: `${k * 0.08}s` }} rx="8" ry="5.4" cx="8" fill={k % 2 ? "#c4302a" : "#dc4434"} />
      </g>
    ))}
    <circle r="4.4" fill="#2b2230" />
  </svg>
);

export const natureDecor: Decor = { Backdrop, HeroTop: ArchScene, HeroBelowTitle: Divider, Footer, Celebrate };
