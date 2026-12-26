import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { GlobalContext } from "../..";
import { loadGithub } from "../../lib/clientCache";
import RepoCard from "./RepoCard";

/** Dashboard strip. The dashboard is about stats, so a GitHub failure just hides it. */
export default function PinnedProjects() {
  const { userInfo } = useContext(GlobalContext);
  const { githubUsername: username, pinnedRepos: pins = [] } = userInfo?.userData || {};
  const [repos, setRepos] = useState([]);

  useEffect(() => {
    if (!username || !pins.length) return undefined;
    let active = true;
    loadGithub(username)
      .then((data) => active && setRepos(data.repos))
      .catch((error) => console.error("Pinned projects failed to load:", error));
    return () => {
      active = false;
    };
  }, [username, pins.length]);

  const pinned = pins.map((name) => repos.find((repo) => repo.name === name)).filter(Boolean);

  if (username && !pinned.length && pins.length) return null;

  return (
    <section className="third-row">
      <div className="pinned-head">
        <h3 className="awardHeading">Projects</h3>
        <Link to="/projects">{username ? "Manage projects" : "Connect GitHub"}</Link>
      </div>
      {pinned.length > 0
        ? <ul className="repo-grid">{pinned.map((repo) => <RepoCard key={repo.id} repo={repo} pinned />)}</ul>
        : <p className="form-status">{username ? "Pin up to 6 projects to show them here." : "Connect GitHub to show your best projects here."}</p>}
    </section>
  );
}
