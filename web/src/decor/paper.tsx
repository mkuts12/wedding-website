import type { Decor } from "./types.ts";

const INK = "#1f3c88";

// Shared filter that makes clean SVG strokes wobble like a pen line.
const RoughFilter = () => (
  <svg width="0" height="0" className="absolute">
    <filter id="rough">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" />
      <feDisplacementMap in="SourceGraphic" scale="3" />
    </filter>
  </svg>
);

const Doodle = ({ d, size, className }: { d: string; size: number; className: string }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden>
    <path d={d} fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" filter="url(#rough)" />
  </svg>
);

const HEART = "M12 20s-7-4.4-9.2-8.6A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 9.2 4.8C19 15.6 12 20 12 20z";
const STAR = "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z";
const SWIRL = "M4 14c3-6 9-6 9-1s-6 4-5-1 8-6 12-2";

const Backdrop = () => (
  <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden>
    <RoughFilter />
    {/* Notebook margin line, on the right because the page is RTL. */}
    <div className="absolute inset-y-0 right-2 w-0.5 bg-[#f2a3a3] sm:right-12" />
    <div className="absolute -bottom-10 -left-10 h-48 w-48 rounded-full border-[10px] border-[#c9a77a]/15" />
  </div>
);

const HeroTop = () => (
  <>
    <Doodle d={HEART} size={44} className="absolute -top-4 left-2 -rotate-12" />
    <Doodle d={STAR} size={30} className="absolute top-10 right-4 rotate-6" />
    <Doodle d={SWIRL} size={40} className="absolute top-36 left-0" />
  </>
);

const HeroBelowTitle = () => (
  <svg viewBox="0 0 300 24" className="mx-auto -mt-2 h-6 w-64" aria-hidden>
    <path d="M6 16 C 70 4, 150 22, 294 8" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" filter="url(#rough)" />
  </svg>
);

const Celebrate = () => (
  <div className="flex justify-center gap-1">
    <Doodle d={HEART} size={36} className="-rotate-12" />
    <Doodle d={HEART} size={28} className="mt-3 rotate-12" />
  </div>
);

export const paperDecor: Decor = { Backdrop, HeroTop, HeroBelowTitle, Celebrate };
