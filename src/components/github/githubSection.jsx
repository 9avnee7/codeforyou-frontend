import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { LoaderCircle } from "lucide-react";
import { GlobalContext } from "../..";
import { loadGithub } from "../../lib/clientCache";
import Reveal from "../motion/Reveal";
import RepoCard from "../projects/RepoCard";
import { GITHUB_DRAFT_KEY, languageColor } from "../projects/repoUtils";
import { countLanguages } from "../share/useProfile";
import "../projects/projects.css";
import "./githubSection.css";

const daysAgo = (days) => new Date(Date.now() - days * 86400000).toISOString();

const sample = {
  repos: [
    { id: 1, name: "graph-visualizer", description: "Step through BFS, DFS and Dijkstra on your own graphs.", language: "TypeScript", topics: ["algorithms"], stars: 48, forks: 6, pushedAt: daysAgo(3) },
    { id: 2, name: "contest-bot", description: "Posts the next Codeforces round to a Discord channel.", language: "Python", topics: ["discord"], stars: 21, forks: 2, pushedAt: daysAgo(12) },
    { id: 3, name: "cp-templates", description: "Segment trees, tries and flows, ready to paste.", language: "C++", topics: [], stars: 9, forks: 1, pushedAt: daysAgo(40) },
  ],
  languages: [["TypeScript", 6], ["Python", 4], ["C++", 3]],
};

export default function GithubSection() {
  const { loggedIn, userInfo, setRedirectionPath } = useContext(GlobalContext);
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const isConnected = Boolean(loggedIn && userInfo?.userData?.githubUsername);

  const handlePreview = async (event) => {
    event.preventDefault();
    const username = input.trim().replace(/^.*github\.com\//i, "").replace(/^@/, "").replace(/\/.*$/, "");
    if (!username) {
      setError("Enter a GitHub username.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const { profile, repos } = await loadGithub(username);
      const own = repos.filter((repo) => !repo.isFork);
      setPreview({
        username: profile.username,
        count: own.length,
        repos: [...own].sort((a, b) => b.stars - a.stars || new Date(b.pushedAt) - new Date(a.pushedAt)).slice(0, 3),
        languages: countLanguages(own).slice(0, 5),
      });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setLoading(false);
    }
  };

  const openProjects = () => {
    // Carries the previewed name through sign-up to the connect form.
    if (preview) sessionStorage.setItem(GITHUB_DRAFT_KEY, preview.username);
    setRedirectionPath("projects");
    navigate(loggedIn ? "/projects" : "/register");
  };

  const { repos, languages } = preview || sample;

  return (
    <section className="section" id="github">
      <div className="github-pitch">
        <Reveal>
          <h2>Your GitHub counts too.</h2>
          <p className="github-copy">List your public projects next to your practice, see your languages at a glance, and pin your best work to your profile.</p>
          <form onSubmit={handlePreview}>
            <label htmlFor="github-preview">Try it with any GitHub username</label>
            <div className="github-field">
              <span aria-hidden="true">github.com/</span>
              <input id="github-preview" value={input} autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-invalid={Boolean(error)} aria-describedby={error ? "github-preview-error" : undefined} onChange={(event) => setInput(event.target.value)} />
              <button type="submit" className="btn btn-secondary" disabled={loading}>{loading ? <LoaderCircle size={18} className="notice-spin" aria-label="Loading" /> : "Preview"}</button>
            </div>
            {error && <p className="projects-error" id="github-preview-error" role="alert">{error}</p>}
          </form>
          <button type="button" className="btn btn-primary" onClick={openProjects}>{isConnected ? "Open your projects" : "Connect GitHub"}</button>
        </Reveal>

        <Reveal delay={0.08} className="github-stage">
          <p role="status">{preview ? `${preview.count} ${preview.count === 1 ? "project" : "projects"} by @${preview.username}` : "Sample projects"}</p>
          <div className="github-languages">
            {languages.map(([name, count]) => (
              <motion.span key={name} layout style={{ flexGrow: count, "--lang": languageColor(name) }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}>{name}</motion.span>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.ul key={preview?.username || "sample"} className="github-repos" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }}>
              {repos.map((repo) => <RepoCard key={repo.id} repo={repo} />)}
              {!repos.length && <li className="empty-state">No public projects on this account yet.</li>}
            </motion.ul>
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  );
}
