import type { CSSProperties } from "react";
import { couple, type Person } from "../content.ts";
import type { Decor } from "./types.ts";

// Deterministic pseudo-random in [0, 1), so decorations stay put between renders.
const rand = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const DARK = "#1e1428";
const PINK = "#ff3d8b";
const GOLD = "#f2c14e";

type Circle = [number, number, number];
const CURLS_BACK: Circle[] = [[-10, -12, 7], [10, -12, 7], [0, -15, 8], [-16, -3, 7], [16, -3, 7], [-17, 8, 6], [17, 8, 6]];
const CURLS_FRONT: Circle[] = [[-9, -13, 5], [-3, -15, 5], [3, -15, 5], [9, -13, 5]];

const Curls = ({ circles, color }: { circles: Circle[]; color: string }) => (
  <g fill={color}>
    {circles.map(([cx, cy, r]) => (
      <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
    ))}
  </g>
);

// Flat cartoon performer from the waist up, centered on the head.
const Performer = ({ person: p, x, y, singing }: { person: Person; x: number; y: number; singing?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    {p.hair === "curly" && <Curls circles={CURLS_BACK} color={p.hairColor} />}
    <rect x="-4" y="12" width="8" height="12" fill={p.skin} />
    <path d="M-18 22 Q0 16 18 22 L22 70 H-22 Z" fill="#fff" />
    <rect x="-20" y="38" width="40" height="5" fill={p.accent} />
    <ellipse rx="16" ry="17" fill={p.skin} />
    {p.beard && <path d="M-15.5 2 Q-15 18 0 19 Q15 18 15.5 2 Q13 11 6 11.5 Q0 9 -6 11.5 Q-13 11 -15.5 2 Z" fill={p.hairColor} />}
    {singing ? (
      <path d="M-8.5 0 q2.5 -2.5 5 0 M3.5 0 q2.5 -2.5 5 0" stroke={DARK} strokeWidth="1.4" fill="none" strokeLinecap="round" />
    ) : (
      <>
        <ellipse cx="-6" rx="1.6" ry="2.2" fill={DARK} />
        <ellipse cx="6" rx="1.6" ry="2.2" fill={DARK} />
      </>
    )}
    <ellipse cx="-11" cy="6" rx="2.4" ry="1.3" fill="#f59ab0" opacity="0.6" />
    <ellipse cx="11" cy="6" rx="2.4" ry="1.3" fill="#f59ab0" opacity="0.6" />
    {singing ? (
      <ellipse cy="8.5" rx="3" ry="3.8" fill="#6b1f2e" />
    ) : (
      <path d="M-3 7.5 Q0 10 3 7.5" stroke={p.beard ? "#f3d6c0" : DARK} strokeWidth="1.2" fill="none" strokeLinecap="round" />
    )}
    {p.glasses && (
      <g fill="rgb(255 255 255 / 0.2)" stroke={DARK} strokeWidth="1.2">
        <circle cx="-6" r="4.2" />
        <circle cx="6" r="4.2" />
        <path d="M-1.8 0 h3.6" />
      </g>
    )}
    {p.hair === "short" ? (
      <path d="M-16 -2 Q-17 -19 0 -19 Q17 -19 16 -2 Q14 -10 8 -11 Q0 -7 -7 -11 Q-13 -10 -16 -2 Z" fill={p.hairColor} />
    ) : (
      <Curls circles={CURLS_FRONT} color={p.hairColor} />
    )}
  </g>
);

const Arm = ({ d, skin, className }: { d: string; skin: string; className?: string }) => (
  <path d={d} stroke={skin} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" className={className} />
);

const Cymbal = ({ x, y, tilt }: { x: number; y: number; tilt: number }) => (
  <g>
    <path d={`M${x} ${y} V188`} stroke="#8c8ca0" strokeWidth="1.5" />
    <ellipse className="cymbal" cx={x} cy={y} rx="17" ry="3.5" fill={GOLD} stroke="#b8862a" transform={`rotate(${tilt} ${x} ${y})`} />
  </g>
);

const Tom = ({ x, y }: { x: number; y: number }) => (
  <g>
    <rect x={x - 12} y={y} width="24" height="12" fill={PINK} />
    <ellipse cx={x} cy={y + 12} rx="12" ry="4" fill={PINK} />
    <ellipse cx={x} cy={y} rx="12" ry="4" fill="#f4f0ff" stroke="#c8c2dc" />
  </g>
);

// Nitsan behind the drums, singing into a boom mic; Michael at a grand piano.
const Stage = () => {
  const [michael, nitsan] = couple;
  return (
    <svg viewBox="0 0 320 210" className="mx-auto mb-8 w-full max-w-md" aria-hidden>
      <defs>
        <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.04" />
        </linearGradient>
      </defs>
      <rect y="178" width="320" height="32" rx="6" fill="#2b1d3d" />
      <rect y="176" width="320" height="3" fill={PINK} opacity="0.8" />
      <polygon points="82,0 98,0 150,186 30,186" fill="url(#beam)" />
      <polygon points="222,0 238,0 300,186 170,186" fill="url(#beam)" />

      {/* Michael: lid behind him, then him, then the piano case in front. */}
      <polygon points="200,122 300,64 312,68 292,122" fill="#1d1527" stroke="#4a3a62" />
      <path d="M272 122 L284 88" stroke="#4a3a62" strokeWidth="2" />
      <Performer person={michael} x={226} y={74} />
      <path d="M196 122 H292 Q314 122 314 140 Q314 154 298 154 H196 Z" fill="#120c18" stroke="#4a3a62" />
      <path d="M202 154 V188 M296 154 V188" stroke="#120c18" strokeWidth="4" />
      <rect x="194" y="118" width="64" height="9" fill="#fff" stroke="#4a3a62" />
      <path d={Array.from({ length: 9 }, (_, k) => `M${200 + k * 6.5} 118 v5`).join(" ")} stroke={DARK} strokeWidth="2.6" />
      <g className="keys-l">
        <Arm d="M209 98 L203 112 L210 119" skin={michael.skin} />
      </g>
      <g className="keys-r">
        <Arm d="M243 98 L249 112 L242 119" skin={michael.skin} />
      </g>

      {/* Nitsan: body, arms with sticks, then the kit in front. */}
      <Performer person={nitsan} x={92} y={70} singing />
      <g className="stick-l">
        <Arm d="M76 94 L60 108 L66 116" skin={nitsan.skin} />
        <path d="M66 116 L50 128" stroke="#e8d3a8" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <g className="stick-r">
        <Arm d="M108 94 L124 108 L118 116" skin={nitsan.skin} />
        <path d="M118 116 L134 128" stroke="#e8d3a8" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <Cymbal x={36} y={112} tilt={-12} />
      <Cymbal x={150} y={106} tilt={10} />
      <Tom x={74} y={124} />
      <Tom x={110} y={124} />
      <circle cx="92" cy="158" r="28" fill="#f4f0ff" stroke={PINK} strokeWidth="4" />
      <text x="92" y="160" textAnchor="middle" dominantBaseline="middle" fontSize="13" fontWeight="700" fill={PINK} fontFamily="Rubik, sans-serif">
        מ ♥ נ
      </text>
      <path d="M128 188 L121 98 L106 80" stroke="#8c8ca0" strokeWidth="2" fill="none" />
      <rect x="99" y="76" width="9" height="5" rx="2.5" fill="#3a3a48" transform="rotate(35 103 78)" />
    </svg>
  );
};

const NOTES = ["♪", "♫", "♬", "♩"];
const NOTE_COLORS = [PINK, GOLD, "#5ef2ff", "#c79bff"];

const notes = Array.from({ length: 12 }, (_, i) => ({
  left: `${rand(i + 60) * 100}%`,
  size: 16 + rand(i + 61) * 14,
  duration: `${9 + rand(i + 62) * 8}s`,
  delay: `${-rand(i + 63) * 17}s`,
  glyph: NOTES[i % NOTES.length],
  color: NOTE_COLORS[i % NOTE_COLORS.length],
}));

const Backdrop = () => (
  <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
    <div className="spot spot-left" />
    <div className="spot spot-right" />
    {notes.map(({ left, size, duration, delay, glyph, color }) => (
      <span
        key={left}
        className="ember absolute -bottom-8"
        style={{ left, fontSize: size, color, textShadow: `0 0 10px ${color}`, animationDuration: duration, animationDelay: delay } as CSSProperties}
      >
        {glyph}
      </span>
    ))}
  </div>
);

// Equalizer bars under the names.
const HeroBelowTitle = () => (
  <div className="mx-auto mt-5 flex h-10 w-40 items-end justify-center gap-1.5" aria-hidden>
    {Array.from({ length: 9 }, (_, i) => (
      <span key={i} className="eq-bar h-full w-2.5 rounded-sm" style={{ animationDelay: `${-rand(i + 80) * 1.2}s` }} />
    ))}
  </div>
);

// Crowd silhouettes, some with hands in the air.
const Footer = () => (
  <footer className="mt-16 bg-gradient-to-b from-transparent to-[#ff3d8b]/35" aria-hidden>
    <svg viewBox="0 0 800 110" preserveAspectRatio="xMidYMax slice" className="block h-28 w-full sm:h-32">
      <g fill="#07050d">
        {Array.from({ length: 34 }, (_, n) => {
          const x = n * 24 + rand(n + 200) * 10;
          const top = 52 + rand(n + 201) * 22;
          const cheering = rand(n + 202) > 0.55;
          return (
            <g key={n}>
              <circle cx={x} cy={top} r="11" />
              <rect x={x - 16} y={top + 10} width="32" height={110 - top} rx="12" />
              {cheering && <path d={`M${x - 12} ${top + 14} L${x - 20} ${top - 22} M${x + 12} ${top + 14} L${x + 18} ${top - 24}`} stroke="#07050d" strokeWidth="6" strokeLinecap="round" />}
            </g>
          );
        })}
      </g>
    </svg>
  </footer>
);

const Celebrate = () => (
  <div className="flex justify-center">
    <span className="stamp">כניסה מאושרת</span>
  </div>
);

export const bandDecor: Decor = { Backdrop, HeroTop: Stage, HeroBelowTitle, Footer, Celebrate };
