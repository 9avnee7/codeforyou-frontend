export const MAX_PINS = 6;
export const GITHUB_DRAFT_KEY = "cfy-github-draft";

const colors = {
  JavaScript: "#f1e05a", TypeScript: "#5b9bd8", Python: "#6fa8dc", Java: "#d08b3c", "C++": "#f3648f", C: "#a9a9a9", "C#": "#4fbf5b",
  Go: "#2fc3e4", Rust: "#dea584", Ruby: "#e0556a", PHP: "#8d97c9", Kotlin: "#b58cff", Swift: "#f2694c", Dart: "#29c1b0",
  HTML: "#f0703f", CSS: "#a077d6", Shell: "#89e051", "Jupyter Notebook": "#e8883f", Vue: "#4fc08d", Dockerfile: "#6d95a8",
};

export const languageColor = (language) => colors[language] || "#b0ab9c";

const relative = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });

export const timeAgo = (date) => {
  const days = Math.round((new Date(date) - Date.now()) / 86400000);
  if (days > -30) return relative.format(days, "day");
  if (days > -365) return relative.format(Math.round(days / 30), "month");
  return relative.format(Math.round(days / 365), "year");
};
