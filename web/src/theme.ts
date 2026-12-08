import { useEffect, useState } from "react";

export const THEMES = {
  arcade: { label: "מריו", fonts: "family=Rubik:wght@400;500;700;900" },
  maple: { label: "מייפל", fonts: "family=Fredoka:wght@500;700" },
  dnd: { label: "מבוכים", fonts: "family=Frank+Ruhl+Libre:wght@400;700;900" },
  band: { label: "להקה", fonts: "family=Secular+One&family=Rubik:wght@400;500;700" },
} as const;

export type ThemeId = keyof typeof THEMES;

const DEFAULT_THEME: ThemeId = "arcade";

const params = new URLSearchParams(window.location.search);
const isThemeId = (value: string | null): value is ThemeId => value !== null && value in THEMES;

// Preview mode shows the theme picker; guests never get this flag.
export const showThemePicker = params.has("preview");

const initialTheme: ThemeId = isThemeId(params.get("theme")) ? (params.get("theme") as ThemeId) : DEFAULT_THEME;

const applyTheme = (theme: ThemeId) => {
  document.documentElement.dataset.theme = theme;
  const fontLink = document.getElementById("theme-fonts") as HTMLLinkElement;
  fontLink.href = `https://fonts.googleapis.com/css2?${THEMES[theme].fonts}&display=swap`;
};

// Applied before the first render so a non-default theme doesn't flash the default one.
applyTheme(initialTheme);

const rememberInUrl = (theme: ThemeId) => {
  const url = new URL(window.location.href);
  url.searchParams.set("theme", theme);
  window.history.replaceState(null, "", url);
};

export const useTheme = () => {
  const [theme, setTheme] = useState<ThemeId>(initialTheme);

  useEffect(() => {
    applyTheme(theme);
    if (showThemePicker) rememberInUrl(theme);
  }, [theme]);

  return [theme, setTheme] as const;
};
