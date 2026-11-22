import { THEMES, type ThemeId } from "./theme.ts";

type Props = { theme: ThemeId; onChange: (theme: ThemeId) => void };

// Neutral styling on purpose, so it reads the same over every theme.
export const ThemePicker = ({ theme, onChange }: Props) => (
  <nav
    className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-sm gap-1 rounded-full bg-white p-1 shadow-lg ring-1 ring-black/10"
    style={{ fontFamily: "system-ui, sans-serif" }}
  >
    {(Object.keys(THEMES) as ThemeId[]).map((id) => (
      <button
        key={id}
        onClick={() => onChange(id)}
        className={`flex-1 rounded-full px-3 py-2 text-sm font-semibold ${id === theme ? "bg-neutral-900 text-white" : "text-neutral-700"}`}
      >
        {THEMES[id].label}
      </button>
    ))}
  </nav>
);
