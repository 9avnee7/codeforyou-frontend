/* eslint-disable react/prop-types */
import { ExternalLink, GitFork, Pin, Star } from "lucide-react";
import { motion } from "framer-motion";
import { languageColor, timeAgo } from "./repoUtils";
import "./projects.css";

export default function RepoCard({ repo, pinned = false, onTogglePin }) {
  return (
    <motion.li
      layout="position"
      className={`repo-card ${pinned ? "is-pinned" : ""}`}
      style={{ "--lang": languageColor(repo.language) }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 380, damping: 34 }}
    >
      <div className="repo-top">
        <a href={repo.url} target="_blank" rel="noopener noreferrer">{repo.name}</a>
        {onTogglePin && (
          <button type="button" className="repo-pin" aria-pressed={pinned} aria-label={`${pinned ? "Unpin" : "Pin"} ${repo.name}`} onClick={() => onTogglePin(repo.name)}>
            <Pin size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      <p>{repo.description || "No description on GitHub."}</p>
      {repo.topics.length > 0 && <div className="repo-topics">{repo.topics.map((topic) => <span key={topic}>{topic}</span>)}</div>}
      <div className="repo-meta">
        {repo.language && <span><i />{repo.language}</span>}
        {repo.stars > 0 && <span><Star size={14} aria-label="Stars" />{repo.stars.toLocaleString()}</span>}
        {repo.forks > 0 && <span><GitFork size={14} aria-label="Forks" />{repo.forks.toLocaleString()}</span>}
        <span>{repo.archived ? "Archived" : `Updated ${timeAgo(repo.pushedAt)}`}</span>
        {/^https?:\/\//i.test(repo.homepage || "") && (
          <a href={repo.homepage} target="_blank" rel="noopener noreferrer"><ExternalLink size={14} aria-hidden="true" />Live site</a>
        )}
      </div>
    </motion.li>
  );
}
