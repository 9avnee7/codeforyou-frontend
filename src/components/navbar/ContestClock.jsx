/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Timer } from "lucide-react";
import { API_URL } from "../../config";
import { useDismiss } from "../motion/interactions";

const pad = (value) => String(value).padStart(2, "0");

const formatCountdown = (ms) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86400);
  const clock = `${pad(Math.floor((total % 86400) / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
  return days ? `${days}d ${clock}` : clock;
};

const formatStart = (startsAt) =>
  new Date(startsAt).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export function useContests() {
  const [contests, setContests] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/api/upcoming-contests`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : { contests: [] }))
      .then((data) => setContests(data.contests || []))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return contests;
}

function Countdown({ startsAt }) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  return <span className="contest-time">{startsAt > now ? formatCountdown(startsAt - now) : "Started"}</span>;
}

export function ContestList({ contests }) {
  return (
    <ul className="contest-list">
      {contests.map((contest) => (
        <li key={contest.id}>
          <a href={contest.url} target="_blank" rel="noopener noreferrer">
            <span>
              <strong>{contest.name}</strong>
              <small>{formatStart(contest.startsAt)} · {contest.durationMinutes / 60}h</small>
            </span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function ContestClock({ contests }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  useDismiss(wrap, open, () => setOpen(false));

  if (!contests.length) return null;
  const next = contests[0];

  return (
    <div className="contest-clock" ref={wrap}>
      <button type="button" className="contest-trigger" aria-expanded={open} aria-label={`Upcoming contests. Next: ${next.name}`} onClick={() => setOpen((value) => !value)}>
        <Timer size={16} aria-hidden="true" />
        <span className="contest-name">{next.name}</span>
        <Countdown startsAt={next.startsAt} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="nav-popover contest-popover"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
          >
            <p className="nav-popover-title">Next on Codeforces</p>
            <ContestList contests={contests} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
