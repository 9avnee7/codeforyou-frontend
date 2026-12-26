import { API_URL } from "../config";

const SESSION_KEY = "cfy_sid";

const sessionId = () => {
  const existing = sessionStorage.getItem(SESSION_KEY);
  if (existing) return existing;
  const created = crypto.randomUUID();
  sessionStorage.setItem(SESSION_KEY, created);
  return created;
};

const skipPath = (path) => path.startsWith("/admin");

const clickLabel = (target) => {
  if (!(target instanceof Element)) return "";
  const node = target.closest("a, button, summary, [role='button'], input, textarea, select, label") || target;
  if (node instanceof HTMLInputElement && node.type === "password") return "password field";
  const labelled = node.getAttribute("aria-label") || node.getAttribute("title") || node.getAttribute("name") || "";
  const text = (labelled || node.textContent || node.tagName || "").replace(/\s+/g, " ").trim();
  return text.slice(0, 80);
};

const clickTag = (target) => {
  if (!(target instanceof Element)) return "";
  const node = target.closest("a, button, summary, [role='button'], input, textarea, select") || target;
  return (node.tagName || "").toLowerCase();
};

let lastPageView = "";

export function sendActivity(event, accessToken) {
  if (typeof window === "undefined" || skipPath(window.location.pathname)) return;
  const payload = {
    type: event.type,
    path: event.path || window.location.pathname,
    sessionId: sessionId(),
    clickLabel: event.clickLabel,
    clickTag: event.clickTag,
  };

  const headers = { "Content-Type": "application/json" };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  fetch(`${API_URL}/api/activity/events`, {
    method: "POST",
    credentials: "include",
    headers,
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {});
}

export function trackOpen(accessToken) {
  if (sessionStorage.getItem("cfy_opened") === "1") return;
  sessionStorage.setItem("cfy_opened", "1");
  sendActivity({ type: "open" }, accessToken);
}

export function trackPageView(path, accessToken) {
  if (lastPageView === path) return;
  lastPageView = path;
  sendActivity({ type: "page_view", path }, accessToken);
}

export function trackClick(target, accessToken) {
  sendActivity({
    type: "click",
    clickLabel: clickLabel(target),
    clickTag: clickTag(target),
  }, accessToken);
}
