import { useContext, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { GlobalContext } from "../..";
import Reveal from "../motion/Reveal";
import CardPreview from "./CardPreview";
import { DEFAULT_CARD, SHAPES, THEMES } from "./cardCanvas";
import "./shareSection.css";

const sampleDay = (index) => ({ date: new Date(Date.now() - index * 86400000).toISOString().slice(0, 10), count: (index * index * 7 + index * 3) % 11 > 4 ? (index * 5) % 8 : 0 });

const sample = {
  name: "Asha Rao", role: "Backend developer", photo: "", openToWork: true, skills: ["React", "C++", "Graphs"], link: "codeforyou.app/u/asha",
  stats: { solved: 1284, activeDays: 212, bestStreak: 41, rating: 1674 }, repoCount: 14,
  languages: [["TypeScript", 6], ["Python", 4], ["C++", 3]],
  platforms: [{ name: "Leetcode", solved: 612 }, { name: "GeeksforGeeks", solved: 380 }, { name: "CodeForces", solved: 292 }],
  calendar: Array.from({ length: 180 }, (_, index) => sampleDay(index)),
};

export default function ShareSection() {
  const { loggedIn, userInfo, setRedirectionPath } = useContext(GlobalContext);
  const navigate = useNavigate();
  const [shape, setShape] = useState("wide");
  const [theme, setTheme] = useState("lime");
  const options = useMemo(() => ({ ...DEFAULT_CARD, shape, theme, line: sample.role }), [shape, theme]);

  const openShare = () => {
    setRedirectionPath("share");
    navigate(loggedIn ? "/share" : "/register");
  };

  const action = loggedIn ? (userInfo?.userData?.publicProfile ? "Open your card" : "Make your card") : "Make your card";

  return (
    <section className="section" id="share">
      <div className="share-pitch">
        <Reveal>
          <h2>One link for every platform.</h2>
          <p className="share-copy">
            Turn on a public profile and send one link for your stats, activity, platforms and projects. Your email stays private, and you can make it private again whenever you want.
          </p>
          <p className="share-copy">Or design a card with your numbers and post it on LinkedIn, Instagram or your story.</p>
          <button type="button" className="btn btn-primary" onClick={openShare}>{action}</button>
        </Reveal>

        <Reveal delay={0.08} className="share-stage">
          <p>Sample card. Pick a shape and a colour.</p>
          <div className={`share-canvas is-${shape}`}>
            <CardPreview profile={sample} options={options} />
          </div>
          <div className="share-shapes" role="group" aria-label="Card shape">
            {SHAPES.map((item) => (
              <button key={item.id} type="button" aria-pressed={shape === item.id} onClick={() => setShape(item.id)}>
                {shape === item.id && <motion.span layoutId="share-shape" transition={{ type: "spring", stiffness: 480, damping: 36 }} />}
                <strong>{item.name}</strong>
                <small>{item.hint}</small>
              </button>
            ))}
          </div>
          <div className="share-colours" role="group" aria-label="Card colour">
            {THEMES.map((item) => (
              <button key={item.id} type="button" aria-label={item.name} title={item.name} aria-pressed={theme === item.id} style={{ background: item.bg }} onClick={() => setTheme(item.id)} />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
