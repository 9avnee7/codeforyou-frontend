import { useEffect, useState } from "react";

export const THEME_KEY = "cfy-theme";
export const DEFAULT_THEME = "desk";

export const THEMES = [
  { id: "desk", name: "Desk", hint: "Syne type, lime grid, squared buttons" },
  { id: "haunted", name: "Haunted", hint: "Cinzel type, fog, sharp frames" },
  { id: "cartoon", name: "Cartoonistic", hint: "Fredoka type, pills, sticker cards" },
  { id: "paper", name: "Paper", hint: "Serif type, ruled sheet, ink buttons" },
  { id: "terminal", name: "Terminal", hint: "Mono type, scanlines, boxed UI" },
  { id: "sunset", name: "Sunset", hint: "Outfit type, pills, dusk wash" },
];

const IDS = new Set(THEMES.map((theme) => theme.id));
const LIGHT = new Set(["paper", "cartoon"]);

export function isThemeId(value) {
  return IDS.has(value);
}

export function readTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (IDS.has(saved)) return saved;
  } catch {
    /* private mode or blocked storage */
  }
  const current = document.documentElement.getAttribute("data-theme");
  return IDS.has(current) ? current : DEFAULT_THEME;
}

export function applyTheme(id) {
  const theme = IDS.has(id) ? id : DEFAULT_THEME;
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = LIGHT.has(theme) ? "light" : "dark";
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* ignore quota / private mode */
  }
  window.dispatchEvent(new Event("cfy-theme"));
  return theme;
}

export function cssToken(name, fallback = "") {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

export function useThemeName() {
  const [theme, setTheme] = useState(() => (typeof document === "undefined" ? DEFAULT_THEME : readTheme()));

  useEffect(() => {
    const sync = () => setTheme(readTheme());
    window.addEventListener("cfy-theme", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("cfy-theme", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return theme;
}
