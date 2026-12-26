import { API_URL } from "../config";

const PREFIX = "cfy-cache:";
const TTL = 10 * 60 * 1000;
const pending = new Map();

// Older builds cached stats under these names, without a username or an expiry.
["leetcode", "geeksforgeeks", "GFG", "coding ninjas", "codingninjas", "codeforces"].forEach((key) => localStorage.removeItem(key));

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key));
  } catch {
    return null;
  }
};

const write = (key, data) => {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify({ savedAt: Date.now(), data }));
  } catch {
    // Storage is full or blocked. The page still works, it just refetches.
  }
};

export const clearCache = (keyPrefix = "") => {
  Object.keys(localStorage)
    .filter((key) => key.startsWith(PREFIX + keyPrefix))
    .forEach((key) => localStorage.removeItem(key));
};

/** Fresh copy from the browser if there is one, otherwise the API. Falls back to an old copy when the API fails. */
const cachedJson = async (key, path) => {
  const saved = read(key);
  if (saved && Date.now() - saved.savedAt < TTL) return saved.data;

  if (!pending.has(key)) {
    const request = fetch(API_URL + path).then(async (response) => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw Object.assign(new Error(data.message || "The server did not respond properly."), { status: response.status });
      write(key, data);
      return data;
    });
    pending.set(key, request.finally(() => pending.delete(key)));
  }

  try {
    return await pending.get(key);
  } catch (error) {
    if (saved && error.status !== 404) return saved.data;
    throw error;
  }
};

const statPaths = { leetcode: "leetcode", geeksforgeeks: "GFG", "coding ninjas": "codingninjas", codeforces: "codeforces", codechef: "codechef", atcoder: "atcoder", hackerrank: "hackerrank" };
const statKey = (platformName) => `stats:${platformName.toLowerCase().trim()}:`;

/** Saved stats for one platform, or null when none have been stored yet. */
export const loadStats = async (platformName, username) => {
  const platform = platformName.toLowerCase().trim();
  // LeetCode stats are stored under the lowercase username.
  const id = platform === "leetcode" ? username.toLowerCase() : username;
  try {
    return await cachedJson(statKey(platform) + id, `/api/platform/fetch${statPaths[platform]}datafromDB/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error.status === 400 || error.status === 404) return null;
    throw error;
  }
};

export const clearStats = (platformName) => clearCache(statKey(platformName));

export const loadGithub = (username) => cachedJson(`github:${username.toLowerCase()}`, `/api/github/${encodeURIComponent(username)}`);
