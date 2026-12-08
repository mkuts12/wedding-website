import type { CSSProperties } from "react";
import { couple, type Person } from "../content.ts";
import type { Decor } from "./types.ts";

// Deterministic pseudo-random in [0, 1), so decorations stay put between renders.
const rand = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

type Pt = [number, number];

// Front view of an icosahedron: an outer hexagon around a center triangle.
const H: Pt[] = [[50, 4], [89.8, 27], [89.8, 73], [50, 96], [10.2, 73], [10.2, 27]];
const T: Pt[] = [[50, 24], [73, 64], [27, 64]];
const FACES: [Pt[], string][] = [
  [[H[0], H[1], T[0]], "#9c2a22"],
  [[H[1], T[1], T[0]], "#7d1d18"],
  [[H[1], H[2], T[1]], "#5e1411"],
  [[H[2], H[3], T[1]], "#4a0f0d"],
  [[H[3], T[2], T[1]], "#681713"],
  [[H[3], H[4], T[2]], "#4a0f0d"],
  [[H[4], H[5], T[2]], "#741a16"],
  [[H[5], T[0], T[2]], "#8a221c"],
  [[H[5], H[0], T[0]], "#b0352b"],
  [T, "#c2412f"],
];

const D20 = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden>
    {FACES.map(([pts, fill]) => (
      <polygon key={pts.join()} points={pts.map((p) => p.join(",")).join(" ")} fill={fill} stroke="#e2b24f" strokeWidth="1.2" strokeLinejoin="round" />
    ))}
    <text x="50" y="55" textAnchor="middle" dominantBaseline="middle" fontSize="17" fontWeight="900" fill="#f6d77a" fontFamily="Georgia, serif">
      20
    </text>
  </svg>
);

const embers = Array.from({ length: 16 }, (_, i) => ({
  left: `${rand(i + 10) * 100}%`,
  size: 2 + rand(i + 11) * 3,
  duration: `${7 + rand(i + 12) * 7}s`,
  delay: `${-rand(i + 13) * 14}s`,
}));

const Torchlight = ({ side }: { side: "left" | "right" }) => (
  <div
    className={`flicker absolute top-1/3 h-96 w-72 ${side === "left" ? "-left-36" : "-right-36"}`}
    style={{ background: "radial-gradient(closest-side, rgb(255 150 50 / 0.28), transparent)" }}
  />
);

const Backdrop = () => (
  <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
    <Torchlight side="left" />
    <Torchlight side="right" />
    {embers.map(({ left, size, duration, delay }) => (
      <span
        key={left}
        className="ember absolute -bottom-2 rounded-full bg-[#ffb347]"
        style={{ left, width: size, height: size, boxShadow: "0 0 6px 2px rgb(255 140 40 / 0.7)", animationDuration: duration, animationDelay: delay } as CSSProperties}
      />
    ))}
  </div>
);

const INK = "#2a1a0d";

type Circle = [number, number, number];
const CURLS_BACK: Circle[] = [[42, 22, 8], [58, 22, 8], [50, 20, 8], [36, 30, 8], [64, 30, 8], [33, 42, 7], [67, 42, 7], [35, 54, 6], [65, 54, 6]];
const CURLS_FRONT: Circle[] = [[40, 28, 5], [46, 25, 5], [54, 25, 5], [60, 28, 5]];

const Curls = ({ circles, color }: { circles: Circle[]; color: string }) => (
  <g fill={color} stroke={INK} strokeWidth="1.2">
    {circles.map(([cx, cy, r]) => (
      <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
    ))}
  </g>
);

// Adventurer portrait in a gold medallion: ivory gown, cloak in the person's accent color.
const Portrait = ({ person: p, id }: { person: Person; id: string }) => (
  <svg viewBox="0 0 100 100" className="w-24 shrink-0 sm:w-28" aria-hidden>
    <defs>
      <clipPath id={`${id}-clip`}>
        <circle cx="50" cy="50" r="44" />
      </clipPath>
      <radialGradient id={`${id}-bg`}>
        <stop offset="0" stopColor="#7a2a1e" />
        <stop offset="1" stopColor="#2a0b09" />
      </radialGradient>
    </defs>
    <circle cx="50" cy="50" r="44" fill={`url(#${id}-bg)`} />
    <g clipPath={`url(#${id}-clip)`}>
      {p.hair === "curly" && <Curls circles={CURLS_BACK} color={p.hairColor} />}
      <rect x="44" y="58" width="12" height="20" fill={p.skin} stroke={INK} strokeWidth="1.2" />
      <path d="M14 100 Q16 76 50 74 Q84 76 86 100 Z" fill="#efe6d2" stroke={INK} strokeWidth="1.2" />
      <path d="M39 75.5 Q50 88 61 75.5" fill={p.skin} stroke={INK} strokeWidth="1.2" />
      <path d="M12 100 Q12 80 33 75 L37 100 Z M88 100 Q88 80 67 75 L63 100 Z" fill={p.accent} stroke={INK} strokeWidth="1.2" />
      <circle cx="50" cy="86" r="2.4" fill="#e2b24f" stroke={INK} strokeWidth="0.8" />
      <ellipse cx="50" cy="44" rx="15" ry="19" fill={p.skin} stroke={INK} strokeWidth="1.2" />
      {p.beard && (
        <path d="M35.5 46 Q36 66 50 67 Q64 66 64.5 46 Q62 56 56 57 Q50 54 44 57 Q38 56 35.5 46 Z" fill={p.hairColor} stroke={INK} strokeWidth="1.2" />
      )}
      <path d="M40 39.5 q4 -2 7 0 M53 39.5 q3 -2 7 0" stroke={INK} strokeWidth="1.2" fill="none" />
      <ellipse cx="44" cy="44" rx="2.2" ry="1.3" fill={INK} />
      <ellipse cx="56" cy="44" rx="2.2" ry="1.3" fill={INK} />
      <path d="M50 45 Q48 51 51 52" stroke={INK} strokeWidth="1" fill="none" />
      <path d="M46 55.5 Q50 57.5 54 55.5" stroke={p.beard ? "#e8c9a8" : INK} strokeWidth="1.1" fill="none" />
      {p.glasses && (
        <g fill="rgb(255 255 255 / 0.15)" stroke={INK} strokeWidth="1.1">
          <circle cx="44" cy="44" r="4.6" />
          <circle cx="56" cy="44" r="4.6" />
          <path d="M48.6 44 h2.8" />
        </g>
      )}
      {p.hair === "short" ? (
        <path d="M35 42 Q33 22 50 22 Q67 22 65 42 Q63 32 56 31 Q50 34 44 31 Q37 32 35 42 Z" fill={p.hairColor} stroke={INK} strokeWidth="1.2" />
      ) : (
        <Curls circles={CURLS_FRONT} color={p.hairColor} />
      )}
    </g>
    <circle cx="50" cy="50" r="44" fill="none" stroke="#c9a14a" strokeWidth="3" />
    <circle cx="50" cy="50" r="47.5" fill="none" stroke="#c9a14a" strokeWidth="0.8" opacity="0.6" />
  </svg>
);

const HeroTop = () => (
  <div className="mb-8 flex items-center justify-center gap-3">
    <Portrait person={couple[0]} id="portrait-1" />
    <D20 className="float w-16 shrink-0 drop-shadow-[0_0_18px_rgb(226_178_79/0.45)]" />
    <Portrait person={couple[1]} id="portrait-2" />
  </div>
);

const Sword = ({ angle }: { angle: number }) => (
  <g transform={`translate(100 22) rotate(${angle})`}>
    <path d="M0 -24 L1.6 -21 V-4 H-1.6 V-21 Z" fill="#d8d4cc" />
    <path d="M-6 -4 H6" stroke="#c9a14a" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M0 -4 V4" stroke="#6b3e1f" strokeWidth="2.4" />
    <circle cy="5.8" r="1.9" fill="#c9a14a" />
  </g>
);

const HeroBelowTitle = () => (
  <svg viewBox="0 0 200 30" className="mx-auto mt-4 w-52" aria-hidden>
    <path d="M10 15 H78 M122 15 H190" stroke="#c9a14a" strokeWidth="0.8" />
    <path d="M6 15 l4 -3 l4 3 l-4 3 Z M186 15 l4 -3 l4 3 l-4 3 Z" fill="#c9a14a" />
    <Sword angle={40} />
    <Sword angle={-40} />
  </svg>
);

const MERLON = 12;

// Merlons along the top edge of a wall or tower, flush with both ends.
const Battlements = ({ x0, x1, top }: { x0: number; x1: number; top: number }) => {
  const count = Math.floor((x1 - x0 - MERLON) / (MERLON * 2)) + 1;
  const step = (x1 - x0 - MERLON) / (count - 1);
  return (
    <>
      {Array.from({ length: count }, (_, k) => (
        <rect key={k} x={x0 + k * step} y={top - 9} width={MERLON} height="10" />
      ))}
    </>
  );
};

const TOWERS = [[80, 150, 34], [330, 380, 18], [420, 470, 18], [650, 720, 34]] as const;

const Footer = () => (
  <footer className="mt-16" aria-hidden>
    <svg viewBox="0 0 800 130" preserveAspectRatio="xMidYMax slice" className="block h-32 w-full sm:h-40">
      <g fill="#0b0806">
        <rect x="0" y="82" width="800" height="48" />
        <Battlements x0={0} x1={800} top={82} />
        {TOWERS.map(([x0, x1, top]) => (
          <g key={x0}>
            <rect x={x0} y={top} width={x1 - x0} height={130 - top} />
            <Battlements x0={x0} x1={x1} top={top} />
          </g>
        ))}
      </g>
      <path d="M383 130 V104 A17 17 0 0 1 417 104 V130 Z" fill="#3a1e0c" />
      <g className="flicker" fill="#f3b54a">
        {TOWERS.map(([x0, x1, top]) => (
          <path key={x0} d={`M${(x0 + x1) / 2 - 4} ${top + 28} v-6 a4 4 0 0 1 8 0 v6 Z`} />
        ))}
      </g>
    </svg>
  </footer>
);

const Celebrate = () => (
  <div className="flex flex-col items-center gap-2">
    <D20 className="dice-roll w-16" />
    <span className="font-display text-xl font-black text-accent">הצלחה קריטית!</span>
  </div>
);

export const dndDecor: Decor = { Backdrop, HeroTop, HeroBelowTitle, Footer, Celebrate };
