import type { CSSProperties } from "react";
import type { Decor } from "./types.ts";

type PixelArtProps = { art: string[]; palette: Record<string, string>; px?: number; className?: string; style?: CSSProperties };

// Renders an ASCII grid as crisp SVG pixels; characters missing from the palette are transparent.
const PixelArt = ({ art, palette, px = 4, className, style }: PixelArtProps) => (
  <svg
    viewBox={`0 0 ${art[0].length} ${art.length}`}
    width={art[0].length * px}
    height={art.length * px}
    shapeRendering="crispEdges"
    className={className}
    style={style}
    aria-hidden
  >
    {art.flatMap((row, y) =>
      [...row].map((ch, x) => palette[ch] && <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={palette[ch]} />),
    )}
  </svg>
);

const CLOUD = [
  "........kkkk........",
  ".......kWWWWk.......",
  "...kkk.kWWWWWkkk....",
  "..kWWWkWWWWWWWWWk...",
  ".kWWWWWWWWWWWWWWWk..",
  "kWWWWWWWWWWWWWWWWWk.",
  "kWWWWWWWWWWWWWWWWWWk",
  ".kkkkkkkkkkkkkkkkkk.",
];

const HEART = [".kk.kk.", "kRRkRRk", "kRwRRRk", "kRRRRRk", ".kRRRk.", "..kRk..", "...k..."];

const COIN = ["..kkkk..", ".kYYYYk.", "kYYwYYYk", "kYYwYYOk", "kYYwYYOk", "kYYwYYOk", ".kYYYOk.", "..kkkk.."];

const BUSH = [
  "....kkkk......kkkk....",
  "...kGGGGk....kGGGGk...",
  "..kGGgGGGkkkkGGgGGGk..",
  ".kGGGGGGGGGGGGGGGGGGk.",
  "kGGGgGGGGGGGgGGGGGGGGk",
];

const COLORS = { k: "#000", W: "#fff", R: "#e4282c", w: "#fff", Y: "#fcbc3c", O: "#c47f00", G: "#00a800", g: "#80d010" };

const clouds = [
  { top: "8%", left: "8%", px: 5, duration: "90s", delay: "-20s" },
  { top: "22%", left: "62%", px: 3, duration: "120s", delay: "-75s" },
  { top: "48%", left: "30%", px: 4, duration: "100s", delay: "-45s" },
];

const Backdrop = () => (
  <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
    {clouds.map(({ top, left, px, duration, delay }) => (
      <PixelArt
        key={top}
        art={CLOUD}
        palette={COLORS}
        px={px}
        className="drift absolute"
        style={{ top, left, "--drift-duration": duration, "--drift-delay": delay } as CSSProperties}
      />
    ))}
  </div>
);

const HUD_ITEMS = ["עולם 26-3", "\u2066♥ × 2\u2069", "2027"];

const HeroTop = () => (
  <div className="mb-10 flex justify-between text-sm font-bold text-white [text-shadow:2px_2px_0_#000]">
    {HUD_ITEMS.map((item) => (
      <span key={item} dir="auto">{item}</span>
    ))}
  </div>
);

const HeroBelowTitle = () => <PixelArt art={HEART} palette={COLORS} px={5} className="bob mx-auto mt-4" />;

// 48×48 brick tile: two offset rows of 24px bricks with mortar and highlight lines.
const Ground = () => (
  <svg width="100%" height="72" aria-hidden className="block">
    <defs>
      <pattern id="brick" width="48" height="48" patternUnits="userSpaceOnUse">
        <rect width="48" height="48" fill="#c84c0c" />
        <rect width="48" height="3" fill="#000" />
        <rect y="24" width="48" height="3" fill="#000" />
        <rect x="0" width="3" height="24" fill="#000" />
        <rect x="24" y="24" width="3" height="24" fill="#000" />
        <rect x="3" y="3" width="45" height="3" fill="#fc9838" />
        <rect x="27" y="27" width="21" height="3" fill="#fc9838" />
        <rect y="27" width="24" height="3" fill="#fc9838" />
      </pattern>
    </defs>
    <rect width="100%" height="72" fill="url(#brick)" />
  </svg>
);

const Footer = () => (
  <footer className="relative mt-16" aria-hidden>
    <div className="absolute bottom-full left-6 flex flex-col items-center">
      <div className="pipe-part h-8 w-20" />
      <div className="pipe-part -mt-1 h-14 w-16" />
    </div>
    <PixelArt art={BUSH} palette={COLORS} px={4} className="absolute bottom-full right-8" />
    <Ground />
  </footer>
);

const Celebrate = () => (
  <div className="flex items-center justify-center gap-2">
    <PixelArt art={COIN} palette={COLORS} px={5} className="coin-spin" />
    <span className="text-xl font-black" dir="ltr">+1</span>
  </div>
);

export const arcadeDecor: Decor = { Backdrop, HeroTop, HeroBelowTitle, Footer, Celebrate };
