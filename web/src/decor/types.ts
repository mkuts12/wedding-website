import type { FC } from "react";

// Optional decoration slots a theme can fill.
export type Decor = {
  Backdrop?: FC;
  HeroTop?: FC;
  HeroBelowTitle?: FC;
  Footer?: FC;
  Celebrate?: FC;
};
