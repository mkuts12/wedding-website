import type { ThemeId } from "../theme.ts";
import { arcadeDecor } from "./arcade.tsx";
import { natureDecor } from "./nature.tsx";
import { paperDecor } from "./paper.tsx";
import type { Decor } from "./types.ts";

export const DECOR: Record<ThemeId, Decor> = { nature: natureDecor, paper: paperDecor, arcade: arcadeDecor };
