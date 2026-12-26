import { useContext, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Github, LoaderCircle, Search } from "lucide-react";
import { GlobalContext } from "../..";
import { loadGithub } from "../../lib/clientCache";
import { saveProfile } from "../../lib/saveProfile";
import RepoCard from "./RepoCard";
import { GITHUB_DRAFT_KEY, languageColor, MAX_PINS } from "./repoUtils";
import "./projects.css";

const sorters = {
  updated: (a, b) => new Date(b.pushedAt) - new Date(a.pushedAt),
  stars: (a, b) => b.stars - a.stars,
  name: (a, b) => a.name.localeCompare(b.name),
};

const usernameFromLink = (link = "") => link.match(/github\.com\/([a-z\d-]+)/i)?.[1] || "";

const Projects = () => {
  const { userInfo, setUserInfo, setNotice } = useContext(GlobalContext);
  const user = userInfo?.userData;
  const username = user?.githubUsername || "";
  const pins = user?.pinnedRepos || [];

  const suggested = sessionStorage.getItem(GITHUB_DRAFT_KEY) || usernameFromLink(user?.githubURL);

  const [input, setInput] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [connectError, setConnectError] = useState("");
  const [github, setGithub] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState(null);
  const [sort, setSort] = useState("updated");
  const [showForks, setShowForks] = useState(false);

  useEffect(() => {
    if (!username) return undefined;
    let active = true;
    setGithub(null);
    setLoadError("");
    loadGithub(username)
      .then((data) => active && setGithub(data))
      .catch((error) => active && setLoadError(error.message));
    return () => {
      active = false;
    };
  }, [username, attempt]);

  const mergeUser = (updated) => setUserInfo((previous) => ({ ...previous, userData: { ...previous?.userData, ...updated } }));

  const connect = async (event) => {
    event.preventDefault();
    const typed = (input ?? suggested).trim();
    const wanted = usernameFromLink(typed) || typed.replace(/^@/, "");
    if (!wanted) {
      setConnectError("Enter your GitHub username.");
      return;
    }
    setConnecting(true);
    setConnectError("");
    try {
      const { profile } = await loadGithub(wanted);
      const details = { githubUsername: profile.username, pinnedRepos: [] };
      if (!user?.githubURL) details.githubURL = profile.url;
      mergeUser(await saveProfile(details));
      sessionStorage.removeItem(GITHUB_DRAFT_KEY);
      setInput(null);
      setLanguage(null);
    } catch (error) {
      setConnectError(error.message);
    } finally {
      setConnecting(false);
    }
  };

  const disconnect = async () => {
    try {
      mergeUser(await saveProfile({ githubUsername: "", pinnedRepos: [] }));
      setInput(username);
    } catch (error) {
      setNotice({ status: "error", title: "Account not changed", message: error.message });
    }
  };

  const togglePin = async (name) => {
    const isPinned = pins.includes(name);
    if (!isPinned && pins.length >= MAX_PINS) {
      setNotice({ status: "error", title: `${MAX_PINS} projects already pinned`, message: "Unpin one first to make room." });
      return;
    }
    const next = isPinned ? pins.filter((pin) => pin !== name) : [...pins, name];
    mergeUser({ pinnedRepos: next });
    try {
      await saveProfile({ pinnedRepos: next });
    } catch (error) {
      mergeUser({ pinnedRepos: pins });
      setNotice({ status: "error", title: "Pin not saved", message: error.message });
    }
  };

  const own = useMemo(() => (github?.repos || []).filter((repo) => showForks || !repo.isFork), [github, showForks]);

  const languages = useMemo(() => {
    const counts = new Map();
    own.forEach((repo) => repo.language && counts.set(repo.language, (counts.get(repo.language) || 0) + 1));
    return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [own]);

  if (!username) {
    return (
      <div className="projects-page">
        <form className="github-connect" onSubmit={connect}>
          <Github size={40} aria-hidden="true" />
          <h1>Put your projects next to your practice.</h1>
          <p>Enter your GitHub username to list your public repositories here. Pin the best ones to your dashboard.</p>
          <label htmlFor="github-username">GitHub username</label>
          <div className="github-field">
            <span aria-hidden="true">github.com/</span>
            <input
              id="github-username"
              value={input ?? suggested}
              onChange={(event) => setInput(event.target.value)}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              aria-invalid={Boolean(connectError)}
              aria-describedby={connectError ? "github-error" : undefined}
            />
          </div>
          {connectError && <p className="projects-error" id="github-error" role="alert">{connectError}</p>}
          <button type="submit" className="btn btn-primary" disabled={connecting}>
            {connecting ? <><LoaderCircle size={16} className="notice-spin" />Looking you up…</> : "Connect GitHub"}
          </button>
        </form>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="projects-page">
        <h1>Projects</h1>
        <p className="projects-error" role="alert">{loadError}</p>
        <div className="projects-actions">
          <button type="button" className="btn btn-primary" onClick={() => setAttempt((count) => count + 1)}>Try again</button>
          <button type="button" className="btn btn-secondary" onClick={disconnect}>Change account</button>
        </div>
      </div>
    );
  }

  if (!github) return <div className="page-fallback">Loading projects from GitHub…</div>;

  const search = query.trim().toLowerCase();
  const pinned = pins.map((name) => github.repos.find((repo) => repo.name === name)).filter(Boolean);
  const shown = own
    .filter((repo) => !pins.includes(repo.name))
    .filter((repo) => !language || repo.language === language)
    .filter((repo) => !search || [repo.name, repo.description, ...repo.topics].some((text) => text?.toLowerCase().includes(search)))
    .sort(sorters[sort]);

  return (
    <div className="projects-page">
      <header className="projects-head">
        <img src={github.profile.avatar} alt="" width={64} height={64} />
        <div>
          <h1>{github.profile.name || github.profile.username}</h1>
          <p>
            <a href={github.profile.url} target="_blank" rel="noopener noreferrer">@{github.profile.username}</a>
            {" · "}{github.profile.publicRepos} public repositories · {github.profile.followers.toLocaleString()} followers
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={disconnect}>Change account</button>
      </header>

      {languages.length > 0 && (
        <div className="language-bar" role="group" aria-label="Filter by language">
          {languages.map(([name, count]) => (
            <motion.button
              key={name}
              type="button"
              aria-pressed={language === name}
              className={language && language !== name ? "is-dim" : ""}
              style={{ flexGrow: count, "--lang": languageColor(name) }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              onClick={() => setLanguage(language === name ? null : name)}
            >
              <b>{name}</b><span>{count}</span>
            </motion.button>
          ))}
        </div>
      )}

      {pinned.length > 0 && (
        <section>
          <h2>Pinned <small>{pinned.length} of {MAX_PINS}, shown on your dashboard</small></h2>
          <ul className="repo-grid">{pinned.map((repo) => <RepoCard key={repo.id} repo={repo} pinned onTogglePin={togglePin} />)}</ul>
        </section>
      )}

      <section>
        <h2>{language ? `${language} projects` : "All projects"} <small>{shown.length}</small></h2>
        <div className="projects-tools">
          <label className="projects-search">
            <Search size={18} aria-hidden="true" />
            <input type="search" placeholder="Search projects" aria-label="Search projects" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <select aria-label="Sort projects" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="updated">Recently updated</option>
            <option value="stars">Most stars</option>
            <option value="name">Name</option>
          </select>
          {github.repos.some((repo) => repo.isFork) && (
            <label className="projects-check"><input type="checkbox" checked={showForks} onChange={(event) => setShowForks(event.target.checked)} />Show forks</label>
          )}
        </div>
        {shown.length > 0
          ? <ul className="repo-grid">{shown.map((repo) => <RepoCard key={repo.id} repo={repo} onTogglePin={togglePin} />)}</ul>
          : <p className="empty-state">{own.length > pinned.length ? "No projects match these filters." : "No other public projects to show."}</p>}
        {github.repos.length === 100 && <p className="projects-note">Showing the 100 most recently updated repositories.</p>}
      </section>
    </div>
  );
};

export default Projects;
