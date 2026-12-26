import { useEffect, useState } from "react";
import { API_URL } from "../../config";
import { loadGithub } from "../../lib/clientCache";

export const profileUrl = (slug) => `${window.location.origin}/u/${slug}`;

export const countLanguages = (repos) => {
  const counts = new Map();
  repos.filter((repo) => !repo.isFork && repo.language).forEach((repo) => counts.set(repo.language, (counts.get(repo.language) || 0) + 1));
  return [...counts].sort((a, b) => b[1] - a[1]);
};

/** Loads a profile summary plus its GitHub projects. GitHub being down never blocks the rest. */
export function useProfile(path, userId) {
  const [state, setState] = useState({ profile: null, error: "" });

  useEffect(() => {
    let active = true;
    setState({ profile: null, error: "" });

    const load = async () => {
      const response = await fetch(`${API_URL}/api/profiles/${path}`, { headers: userId ? { "x-user-id": userId } : {} });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "This profile could not be loaded.");

      const repos = data.githubUsername
        ? await loadGithub(data.githubUsername).then((github) => github.repos).catch(() => [])
        : [];
      return { ...data, repos, repoCount: repos.filter((repo) => !repo.isFork).length, languages: countLanguages(repos) };
    };

    load()
      .then((profile) => active && setState({ profile, error: "" }))
      .catch((error) => active && setState({ profile: null, error: error instanceof TypeError ? "The server did not respond. Try again in a moment." : error.message }));

    return () => {
      active = false;
    };
  }, [path, userId]);

  return state;
}
