import { useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { platformDetails } from "../platformApi/api";
import { CountUp, TiltCard } from "../motion/interactions";
import "./heroBoard.css";

const WEEKS = 14;
const DAYS = 7;
const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Deterministic sample activity: one value per day, per platform.
const sampleDays = (seed, density) => {
  let state = seed;
  return Array.from({ length: WEEKS * DAYS }, () => {
    state = (state * 16807) % 2147483647;
    const roll = state / 2147483647;
    return roll < density ? 1 + Math.floor((roll / density) * 4) : 0;
  });
};

const samples = [
  { name: "Leetcode", label: "LeetCode", days: sampleDays(4211, 0.46) },
  { name: "GeeksforGeeks", label: "GfG", days: sampleDays(977, 0.26) },
  { name: "CodeForces", label: "Codeforces", days: sampleDays(15013, 0.2) },
  { name: "Coding Ninjas", label: "Ninjas", days: sampleDays(6421, 0.16) },
  { name: "CodeChef", label: "CodeChef", days: sampleDays(8831, 0.22) },
  { name: "AtCoder", label: "AtCoder", days: sampleDays(12007, 0.18) },
  { name: "HackerRank", label: "HackerRank", days: sampleDays(5402, 0.14) },
].map((sample) => ({ ...sample, logo: platformDetails.find((platform) => platform.platformName === sample.name)?.logo }));

const longestRun = (days) => {
  let best = 0;
  let run = 0;
  days.forEach((count) => {
    run = count ? run + 1 : 0;
    best = Math.max(best, run);
  });
  return best;
};

const level = (count) => (count === 0 ? 0 : count <= 2 ? 1 : count <= 4 ? 2 : 3);

export default function HeroBoard() {
  const [enabled, setEnabled] = useState(() => samples.map(() => true));
  const [hovered, setHovered] = useState(null);
  const grid = useRef(null);
  const reduceMotion = useReducedMotion();

  const days = useMemo(
    () => Array.from({ length: WEEKS * DAYS }, (_, day) => samples.reduce((sum, sample, index) => sum + (enabled[index] ? sample.days[day] : 0), 0)),
    [enabled]
  );

  const ripple = (origin) => {
    if (reduceMotion || !grid.current) return;
    const week = Math.floor(origin / DAYS);
    const day = origin % DAYS;
    [...grid.current.children].forEach((cell, index) => {
      const distance = Math.hypot(Math.floor(index / DAYS) - week, (index % DAYS) - day);
      cell.animate(
        [{ transform: "scale(1)" }, { transform: "scale(0.35)", borderRadius: "50%" }, { transform: "scale(1)" }],
        { duration: 420, delay: distance * 34, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
    });
  };

  const toggle = (index) => {
    setEnabled((previous) => previous.map((value, position) => (position === index ? !value : value)));
    // Start the wave under the pressed platform.
    ripple(Math.round(((index + 0.5) / samples.length) * WEEKS) * DAYS);
  };

  const cellIndex = (event) => {
    const { index } = event.target.dataset;
    return index === undefined ? null : Number(index);
  };

  return (
    <TiltCard className="hero-board" max={4}>
      <p className="board-hint">Sample data. Switch a platform off and watch the record change.</p>

      <div className="board-platforms">
        {samples.map((sample, index) => (
          <button key={sample.name} type="button" aria-pressed={enabled[index]} onClick={() => toggle(index)}>
            <img className="logo-tile" src={sample.logo} alt="" />
            {sample.label}
          </button>
        ))}
      </div>

      <svg className="board-wires" viewBox="0 0 400 48" preserveAspectRatio="none" aria-hidden="true">
        {samples.map((sample, index) => {
          const x = ((index + 0.5) / samples.length) * 400;
          return <path key={sample.name} className={enabled[index] ? "is-on" : ""} d={`M${x} 0 C ${x} 34, 200 12, 200 48`} />;
        })}
      </svg>

      <dl className="board-totals">
        <div><dt>Solved</dt><dd><CountUp value={days.reduce((sum, count) => sum + count, 0)} /></dd></div>
        <div><dt>Active days</dt><dd><CountUp value={days.filter(Boolean).length} /></dd></div>
        <div><dt>Best streak</dt><dd><CountUp value={longestRun(days)} /></dd></div>
      </dl>

      <div
        className="board-grid"
        ref={grid}
        aria-hidden="true"
        onPointerOver={(event) => setHovered(cellIndex(event))}
        onPointerLeave={() => setHovered(null)}
        onClick={(event) => {
          const index = cellIndex(event);
          if (index !== null) {
            setHovered(index);
            ripple(index);
          }
        }}
      >
        {days.map((count, index) => <span key={index} data-index={index} className={`heat-${level(count)}`} />)}
      </div>

      <p className="board-readout" aria-hidden="true">
        {hovered === null
          ? `${WEEKS} weeks of practice`
          : `Week ${Math.floor(hovered / DAYS) + 1}, ${DAY_NAMES[hovered % DAYS]}: ${days[hovered]} solved`}
      </p>
    </TiltCard>
  );
}
