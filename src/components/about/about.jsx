import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Pin } from "lucide-react";
import { platformDetails } from "../platformApi/api";
import Reveal from "../motion/Reveal";
import CardPreview from "../share/CardPreview";
import { DEFAULT_CARD, THEMES } from "../share/cardCanvas";
import "./about.css";

const ease = [0.22, 1, 0.36, 1];
const colors = ["var(--accent)", "var(--forest)", "var(--gold)", "var(--ink-soft)", "var(--line-strong)", "var(--danger)", "var(--accent-hover)"];
const week = [[2, 1, 0, 1, 1, 0, 1], [1, 0, 2, 0, 1, 1, 0], [2, 1, 0, 1, 0, 1, 2], [0, 1, 1, 0, 2, 0, 1], [2, 1, 2, 1, 1, 1, 0], [3, 0, 2, 1, 0, 2, 1], [1, 2, 0, 1, 1, 0, 2]];

function WeekDemo() {
  return (
    <div className="demo-week">
      <div className="demo-bars">
        {week.map((day, dayIndex) => (
          <div key={dayIndex}>
            <div className="demo-stack">
              {day.map((count, platform) => (
                <motion.span
                  key={platform}
                  style={{ background: colors[platform], height: `${count * 6}%` }}
                  initial={{ opacity: 0, x: (platform - 1.5) * 60, y: -40 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={{ duration: 0.55, delay: dayIndex * 0.04 + platform * 0.09, ease }}
                />
              ))}
            </div>
            <small>{"MTWTFSS"[dayIndex]}</small>
          </div>
        ))}
      </div>
      <ul>
        {platformDetails.map((platform, index) => {
          const slot = ["Leetcode", "GeeksforGeeks", "CodeForces", "Coding Ninjas", "CodeChef", "AtCoder", "HackerRank"].indexOf(platform.platformName);
          return <li key={platform.platformName} style={{ order: slot }}><i style={{ background: colors[slot] ?? colors[index] }} />{platform.platformName}</li>;
        })}
      </ul>
    </div>
  );
}

function ConnectDemo() {
  const handle = "tourist";
  return (
    <div className="demo-connect">
      <p>Codeforces username</p>
      <div className="demo-field">
        <span aria-label={handle}>
          {[...handle].map((letter, index) => (
            <motion.span key={index} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.01, delay: 0.3 + index * 0.09 }}>
              {letter}
            </motion.span>
          ))}
        </span>
        <motion.i initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18, delay: 1.15 }}>
          <Check size={18} aria-hidden="true" />
        </motion.i>
      </div>
      <motion.div className="demo-result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 1.35, ease }}>
        <img className="logo-tile" src={platformDetails.find((platform) => platform.platformName === "CodeForces")?.logo} alt="" />
        <span><strong>Profile found</strong>Rating and contests go to your dashboard.</span>
      </motion.div>
    </div>
  );
}

const sampleRepos = [
  { name: "contest-bot", language: "Python", color: "#6fa8dc" },
  { name: "graph-visualizer", language: "TypeScript", color: "#5b9bd8" },
  { name: "cp-templates", language: "C++", color: "#f3648f" },
  { name: "portfolio", language: "JavaScript", color: "#f1e05a" },
];

function ProjectsDemo() {
  const [pins, setPins] = useState(["graph-visualizer"]);
  const isPinned = (repo) => pins.includes(repo.name);
  const ordered = [...sampleRepos].sort((a, b) => isPinned(b) - isPinned(a));

  return (
    <div className="demo-projects">
      <p>Sample projects. Pin one to move it up.</p>
      <ul>
        {ordered.map((repo) => (
          <motion.li key={repo.name} layout transition={{ type: "spring", stiffness: 420, damping: 32 }}>
            <button
              type="button"
              aria-pressed={isPinned(repo)}
              style={{ "--lang": repo.color }}
              onClick={() => setPins((previous) => (previous.includes(repo.name) ? previous.filter((name) => name !== repo.name) : [...previous, repo.name]))}
            >
              <strong>{repo.name}</strong>
              <span>{repo.language}</span>
              <Pin size={18} aria-hidden="true" />
            </button>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

const sampleDay = (index) => ({ date: new Date(Date.now() - index * 86400000).toISOString().slice(0, 10), count: (index * index * 7 + index * 3) % 11 > 4 ? (index * 5) % 8 : 0 });
const sampleProfile = {
  name: "Asha Rao", role: "", photo: "", openToWork: true, skills: ["React", "C++", "Graphs"], link: "",
  stats: { solved: 1284, activeDays: 212, bestStreak: 41, rating: 1674 }, repoCount: 14,
  languages: [["TypeScript", 6], ["Python", 4], ["C++", 3]],
  platforms: [{ name: "Leetcode", solved: 612 }, { name: "GeeksforGeeks", solved: 380 }, { name: "CodeForces", solved: 292 }],
  calendar: Array.from({ length: 180 }, (_, index) => sampleDay(index)),
};

function CardDemo() {
  const [theme, setTheme] = useState("lime");
  const options = useMemo(() => ({ ...DEFAULT_CARD, theme, line: "Backend developer" }), [theme]);

  return (
    <div className="demo-card">
      <p>Sample card. Pick a colour.</p>
      <CardPreview profile={sampleProfile} options={options} />
      <div>
        {THEMES.map((item) => <button key={item.id} type="button" aria-label={item.name} aria-pressed={theme === item.id} style={{ background: item.bg }} onClick={() => setTheme(item.id)} />)}
      </div>
    </div>
  );
}

const points = [
  { id: "week", title: "One place for the week", copy: "See solved counts, streaks, and topic coverage without hopping between profiles.", Demo: WeekDemo },
  { id: "connect", title: "Add a platform in a minute", copy: "Enter a username. CodeForYou fetches the public stats and stores them on your dashboard.", Demo: ConnectDemo },
  { id: "projects", title: "Show what you build", copy: "Connect GitHub to list your public projects, then pin the best ones to your profile.", Demo: ProjectsDemo },
  { id: "card", title: "Share it with one link", copy: "Turn on a public profile, or design a card for LinkedIn, Instagram, or your story.", Demo: CardDemo },
  // Premium is switched off for now. To restore: import PlanDemo from "./PlanDemo";
  // { id: "plan", title: "Free to start", copy: "Track two platforms on the free plan. Premium raises that limit and unlocks the profile card.", Demo: PlanDemo },
];

const About = () => {
  const [active, setActive] = useState("week");
  const { Demo } = points.find((point) => point.id === active);

  return (
    <section className="section" id="how-it-works">
      <Reveal>
        <h2>Built for people who practice across more than one site.</h2>
      </Reveal>
      <div className="about-layout">
        <div className="about-points">
          {points.map((point) => (
            <button key={point.id} type="button" className="about-point" aria-pressed={active === point.id} onClick={() => setActive(point.id)}>
              {active === point.id && <motion.span layoutId="about-marker" className="about-marker" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <strong>{point.title}</strong>
              <span>{point.copy}</span>
            </button>
          ))}
        </div>
        <Reveal delay={0.08} className="about-stage">
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <Demo />
            </motion.div>
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  );
};

export default About;
