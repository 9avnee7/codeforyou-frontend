import { useEffect, useState } from "react";

export const DASHBOARD_PREFS_KEY = "cfy-dashboard";

export const DEFAULT_DASHBOARD_PREFS = {
  density: "comfortable",
  layout: "ruled",
  awards: true,
  difficulty: true,
  contests: true,
  topics: true,
  projects: true,
};

const DENSITIES = new Set(["comfortable", "compact"]);
const LAYOUTS = new Set(["ruled", "cards"]);

function storageKey(username) {
  return username ? `${DASHBOARD_PREFS_KEY}:${username}` : DASHBOARD_PREFS_KEY;
}

export function readDashboardPrefs(username) {
  try {
    const raw = localStorage.getItem(storageKey(username)) || localStorage.getItem(DASHBOARD_PREFS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      ...DEFAULT_DASHBOARD_PREFS,
      ...parsed,
      density: DENSITIES.has(parsed.density) ? parsed.density : DEFAULT_DASHBOARD_PREFS.density,
      layout: LAYOUTS.has(parsed.layout) ? parsed.layout : DEFAULT_DASHBOARD_PREFS.layout,
      awards: parsed.awards !== false,
      difficulty: parsed.difficulty !== false,
      contests: parsed.contests !== false,
      topics: parsed.topics !== false,
      projects: parsed.projects !== false,
    };
  } catch {
    return { ...DEFAULT_DASHBOARD_PREFS };
  }
}

export function writeDashboardPrefs(prefs, username) {
  const next = { ...DEFAULT_DASHBOARD_PREFS, ...prefs };
  try {
    localStorage.setItem(storageKey(username), JSON.stringify(next));
    localStorage.setItem(DASHBOARD_PREFS_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota / private mode */
  }
  window.dispatchEvent(new Event("cfy-dashboard"));
  return next;
}

export function useDashboardPrefs(username) {
  const [prefs, setPrefs] = useState(() => readDashboardPrefs(username));

  useEffect(() => {
    setPrefs(readDashboardPrefs(username));
    const sync = () => setPrefs(readDashboardPrefs(username));
    window.addEventListener("cfy-dashboard", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("cfy-dashboard", sync);
      window.removeEventListener("storage", sync);
    };
  }, [username]);

  const update = (patch) => {
    setPrefs((current) => writeDashboardPrefs({ ...current, ...patch }, username));
  };

  return [prefs, update];
}
