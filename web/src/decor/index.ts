import type { ThemeId } from "../theme.ts";
import { arcadeDecor } from "./arcade.tsx";
import { bandDecor } from "./band.tsx";
import { dndDecor } from "./dnd.tsx";
import { mapleDecor } from "./maple.tsx";
import type { Decor } from "./types.ts";

export const DECOR: Record<ThemeId, Decor> = { arcade: arcadeDecor, maple: mapleDecor, dnd: dndDecor, band: bandDecor };
