import { API_URL } from "../../config";
import { BATTLE_BANK, BUG_BANK, DAILY_BUGS, DAILY_OUTPUT, LOCAL_QUIZ, PREDICT_BANK } from "./quizBank";

export const shuffle = (items) => {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
};

const withShuffledChoices = (item) => ({
  ...item,
  choices: shuffle(item.choices),
});

export async function loadQuiz(count = 8) {
  return { questions: shuffle(LOCAL_QUIZ).slice(0, count).map(withShuffledChoices), source: "local" };
}

export function loadBattle(count = 5) {
  return shuffle(BATTLE_BANK).slice(0, count).map(withShuffledChoices);
}

export function loadPredict(count = 8) {
  return shuffle(PREDICT_BANK).slice(0, count).map(withShuffledChoices);
}

export function loadBugHunt(count = 6) {
  return shuffle(BUG_BANK).slice(0, count);
}

const hashSeed = (value) => {
  let hash = 2166136261;
  for (const char of String(value)) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const seededShuffle = (items, seed) => {
  const next = [...items];
  let state = seed || 1;
  for (let i = next.length - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
};

export function todayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function loadDaily(date = new Date()) {
  const key = todayKey(date);
  const seed = hashSeed(key);
  const outputs = seededShuffle(DAILY_OUTPUT, seed).slice(0, 3).map((item) => ({
    kind: "output",
    ...withShuffledChoices(item),
  }));
  const bugs = seededShuffle(DAILY_BUGS, seed ^ 0x9e3779b9).slice(0, 2).map((item) => ({
    kind: "bug",
    ...item,
  }));
  return { key, items: seededShuffle([...outputs, ...bugs], seed ^ 0x85ebca6b) };
}

const authHeaders = (accessToken) => {
  const headers = { "Content-Type": "application/json" };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  return headers;
};

export async function fetchFunScores(accessToken) {
  const response = await fetch(`${API_URL}/api/fun/scores`, {
    credentials: "include",
    headers: authHeaders(accessToken),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Scores could not be loaded.");
  return data.scores || {};
}

export async function saveFunScore(game, score, accessToken) {
  const response = await fetch(`${API_URL}/api/fun/scores`, {
    method: "POST",
    credentials: "include",
    headers: authHeaders(accessToken),
    body: JSON.stringify({ game, score }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Score could not be saved.");
  return data.scores || {};
}

export function formatBest(game, scores) {
  const best = scores?.[game]?.best;
  if (!Number.isFinite(best)) return "No score yet";
  if (game === "quiz") return `${best}/8`;
  if (game === "battle") return `${best} rounds won`;
  if (game === "predict") return `${best}/8`;
  if (game === "bughunt") return `${best}/6`;
  if (game === "speed") return `${best} ${best === 1 ? "line" : "lines"}`;
  if (game === "daily") return `${best}/5`;
  return String(best);
}

export function speedRank(lines) {
  if (lines >= 12) return "Ranked";
  if (lines >= 8) return "Sharp";
  if (lines >= 4) return "Steady";
  return "Warm-up";
}
