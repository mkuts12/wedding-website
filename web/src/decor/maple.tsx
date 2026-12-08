import type { CSSProperties } from "react";
import { couple, type Person } from "../content.ts";
import type { Decor } from "./types.ts";

// Deterministic pseudo-random in [0, 1), so decorations stay put between renders.
const rand = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const OUTLINE = "#5a3518";

type Circle = [number, number, number];

const CURLS_BACK: Circle[] = [[20, 12, 9], [40, 12, 9], [30, 9, 10], [12, 22, 9], [48, 22, 9], [9, 34, 8], [51, 34, 8], [11, 45, 7], [49, 45, 7]];
const CURLS_FRONT: Circle[] = [[16, 18, 6], [23, 14, 6.5], [30, 13, 6.5], [37, 14, 6.5], [44, 18, 6]];

const Curls = ({ circles, color }: { circles: Circle[]; color: string }) => (
  <g fill={color} stroke={OUTLINE} strokeWidth="1.5">
    {circles.map(([cx, cy, r]) => (
      <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
    ))}
  </g>
);

// Chibi character: big head, big shiny eyes, small body in a dress.
const Chibi = ({ person: p, className, style }: { person: Person; className?: string; style?: CSSProperties }) => (
  <svg viewBox="0 0 60 84" width="76" className={className} style={style} aria-hidden>
    {p.hair === "curly" && <Curls circles={CURLS_BACK} color={p.hairColor} />}
    <ellipse cx="30" cy="82" rx="16" ry="2" fill="rgb(0 0 0 / 0.15)" />
    <ellipse cx="24.5" cy="80" rx="4.5" ry="2.5" fill="#6b4a2b" />
    <ellipse cx="35.5" cy="80" rx="4.5" ry="2.5" fill="#6b4a2b" />
    <ellipse cx="15" cy="60" rx="3" ry="6.5" fill={p.skin} stroke={OUTLINE} strokeWidth="1.5" transform="rotate(20 15 60)" />
    <ellipse cx="45" cy="60" rx="3" ry="6.5" fill={p.skin} stroke={OUTLINE} strokeWidth="1.5" transform="rotate(-20 45 60)" />
    <path d="M22 49 L38 49 L46 79 Q30 82 14 79 Z" fill="#fff" stroke={OUTLINE} strokeWidth="1.5" />
    <path d="M19.4 60 H40.6 L41.5 63.5 H18.5 Z" fill={p.accent} />
    <ellipse cx="30" cy="30" rx="21" ry="20" fill={p.skin} stroke={OUTLINE} strokeWidth="1.5" />
    {p.beard && (
      <path d="M10.5 31 Q11 52 30 53 Q49 52 49.5 31 Q47 44 38 45 Q30 42 22 45 Q13 44 10.5 31 Z" fill={p.hairColor} stroke={OUTLINE} strokeWidth="1.5" />
    )}
    <ellipse cx="18" cy="39" rx="2.6" ry="1.4" fill="#f5a3a3" opacity="0.7" />
    <ellipse cx="42" cy="39" rx="2.6" ry="1.4" fill="#f5a3a3" opacity="0.7" />
    {[23, 37].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy="33" rx="2.6" ry="3.8" fill="#2a1a10" />
        <circle cx={x + 0.8} cy="31.6" r="1" fill="#fff" />
      </g>
    ))}
    <path d="M27.5 39.5 Q30 42 32.5 39.5" stroke={OUTLINE} strokeWidth="1.3" fill="none" strokeLinecap="round" />
    {p.glasses && (
      <g fill="rgb(255 255 255 / 0.25)" stroke="#2a1a10" strokeWidth="1.3">
        <rect x="17.5" y="28.5" width="11" height="9" rx="3" />
        <rect x="31.5" y="28.5" width="11" height="9" rx="3" />
        <path d="M28.5 32 h3" />
      </g>
    )}
    {p.hair === "short" ? (
      <path
        d="M9.5 30 Q8 8 30 8 Q52 8 50.5 30 Q49 22 44 19 Q36 24 26 19 Q20 23 16 21 Q11 24 9.5 30 Z"
        fill={p.hairColor}
        stroke={OUTLINE}
        strokeWidth="1.5"
      />
    ) : (
      <Curls circles={CURLS_FRONT} color={p.hairColor} />
    )}
  </svg>
);

const Cloud = ({ width, className, style }: { width: number; className?: string; style?: CSSProperties }) => (
  <svg viewBox="0 0 120 52" width={width} className={className} style={style} aria-hidden>
    <g fill="#e2f3ff">
      <circle cx="30" cy="34" r="18" />
      <circle cx="56" cy="26" r="22" />
      <circle cx="84" cy="32" r="18" />
      <rect x="18" y="32" width="82" height="20" rx="10" />
    </g>
    <g fill="#fff">
      <circle cx="30" cy="30" r="16" />
      <circle cx="56" cy="22" r="20" />
      <circle cx="84" cy="28" r="16" />
      <rect x="20" y="28" width="78" height="16" rx="8" />
    </g>
  </svg>
);

const MAPLE_LEAF =
  "M12 1 L13.5 5.5 L16 4.5 L15.2 9 L19.5 6.5 L18.5 9.5 L23 10 L19.5 13 L20.5 15 L15 14.5 L15.5 17.5 L12.6 16 L12.6 23 L11.4 23 L11.4 16 L8.5 17.5 L9 14.5 L3.5 15 L4.5 13 L1 10 L5.5 9.5 L4.5 6.5 L8.8 9 L8 4.5 L10.5 5.5 Z";

const LEAF_COLORS = ["#e8471c", "#f07a12", "#f5b21b", "#d6301a"];

const leaves = Array.from({ length: 10 }, (_, i) => ({
  left: `${rand(i + 40) * 100}%`,
  size: 14 + rand(i + 41) * 12,
  duration: `${14 + rand(i + 42) * 12}s`,
  delay: `${-rand(i + 43) * 26}s`,
  color: LEAF_COLORS[i % LEAF_COLORS.length],
}));

const clouds = [
  { top: "6%", left: "5%", width: 130, duration: "110s", delay: "-30s" },
  { top: "26%", left: "55%", width: 90, duration: "140s", delay: "-90s" },
  { top: "55%", left: "20%", width: 110, duration: "125s", delay: "-60s" },
];

const Backdrop = () => (
  <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
    {clouds.map(({ top, left, width, duration, delay }) => (
      <Cloud
        key={top}
        width={width}
        className="drift absolute opacity-90"
        style={{ top, left, "--drift-duration": duration, "--drift-delay": delay } as CSSProperties}
      />
    ))}
    {leaves.map(({ left, size, duration, delay, color }) => (
      <svg
        key={left}
        viewBox="0 0 24 24"
        width={size}
        height={size}
        className="falling absolute -top-8"
        style={{ left, animationDuration: duration, animationDelay: delay }}
      >
        <path d={MAPLE_LEAF} fill={color} stroke="rgb(0 0 0 / 0.2)" strokeWidth="0.6" />
      </svg>
    ))}
  </div>
);

// Character status bar: level badge and an almost-full EXP bar.
const HeroTop = () => (
  <div className="mx-auto mb-10 flex max-w-xs items-center gap-2 rounded-xl border-2 border-[#1b2840] bg-[#2b3d5e]/90 p-1.5 shadow-md" dir="ltr">
    <span className="rounded-lg bg-gradient-to-b from-[#ffe27a] to-[#f5a800] px-2 py-0.5 text-sm font-bold text-[#5a3518]">Lv. 26</span>
    <div className="relative h-5 flex-1 overflow-hidden rounded-md border border-[#1b2840] bg-[#132036]">
      <div className="h-full w-[99%] bg-gradient-to-b from-[#fff59a] to-[#c8d800]" />
      <span className="absolute inset-0 grid place-items-center text-xs font-bold text-[#2b3d0a]">EXP 99.9%</span>
    </div>
  </div>
);

const Heart = () => (
  <svg viewBox="0 0 24 22" width="26" aria-hidden className="mb-8">
    <path className="pulse" d="M12 21s-8-5-10.5-9.8A5.6 5.6 0 0 1 12 5a5.6 5.6 0 0 1 10.5 6.2C20 16 12 21 12 21z" fill="#ff6f91" stroke={OUTLINE} strokeWidth="1.3" />
  </svg>
);

const HeroBelowTitle = () => (
  <div className="mt-4 flex items-end justify-center gap-2">
    <Chibi person={couple[0]} className="hop" />
    <Heart />
    <Chibi person={couple[1]} className="hop" style={{ animationDelay: "-0.55s" }} />
  </div>
);

const Tree = ({ className }: { className: string }) => (
  <svg viewBox="0 0 80 100" width="80" className={className} aria-hidden>
    <rect x="34" y="55" width="12" height="45" rx="3" fill="#8a5a2b" stroke={OUTLINE} strokeWidth="2" />
    <g fill="#5cc23a" stroke="#2f7a1e" strokeWidth="2">
      <circle cx="40" cy="30" r="24" />
      <circle cx="22" cy="48" r="18" />
      <circle cx="58" cy="48" r="18" />
    </g>
    <circle cx="32" cy="22" r="7" fill="#8be05f" />
  </svg>
);

// Floating grass platform: scalloped grass over dirt with pebbles.
const Footer = () => (
  <footer className="relative mt-20" aria-hidden>
    <Tree className="absolute bottom-full right-6 -mb-1" />
    <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="block h-5 w-full">
      <path d="M0 10 V4 Q5 0 10 4 T20 4 T30 4 T40 4 T50 4 T60 4 T70 4 T80 4 T90 4 T100 4 V10 Z" fill="#5cc23a" />
    </svg>
    <div className="h-4 bg-[#3f9a28]" />
    <div className="h-16 bg-[#c48a4f] [background-image:radial-gradient(circle_at_20%_40%,#a8713c_3px,transparent_4px),radial-gradient(circle_at_70%_70%,#a8713c_4px,transparent_5px)] [background-size:56px_40px]" />
  </footer>
);

const Celebrate = () => (
  <div className="level-up" dir="ltr">
    LEVEL UP!
  </div>
);

export const mapleDecor: Decor = { Backdrop, HeroTop, HeroBelowTitle, Footer, Celebrate };
