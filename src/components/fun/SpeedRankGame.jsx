/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import FunBrief from "./FunBrief";
import FunHud from "./FunHud";
import { shuffle, speedRank } from "./funApi";
import { SPEED_LINES } from "./quizBank";

const ROUND_MS = 40000;

const SpeedRankGame = ({ onScore, onBack, best }) => {
  const [status, setStatus] = useState("brief");
  const [queue, setQueue] = useState([]);
  const [typed, setTyped] = useState("");
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(ROUND_MS);
  const [flash, setFlash] = useState("Type the line exactly. Spaces and symbols count.");
  const [runId, setRunId] = useState(0);
  const saved = useRef(false);
  const scoreRef = useRef(0);
  const inputRef = useRef(null);
  const finishRef = useRef(() => {});

  const current = queue[0] || "";

  finishRef.current = () => {
    setStatus("done");
    if (!saved.current) {
      saved.current = true;
      onScore("speed", scoreRef.current);
    }
  };

  const start = () => {
    saved.current = false;
    scoreRef.current = 0;
    setScore(0);
    setTyped("");
    setLeft(ROUND_MS);
    setQueue(shuffle(SPEED_LINES));
    setFlash("Type the line exactly. Spaces and symbols count.");
    setStatus("playing");
    setRunId((value) => value + 1);
  };

  useEffect(() => {
    if (status === "playing") inputRef.current?.focus();
  }, [status, current]);

  useEffect(() => {
    if (status !== "playing") return undefined;
    const started = Date.now();
    const tick = window.setInterval(() => {
      const remain = Math.max(0, ROUND_MS - (Date.now() - started));
      setLeft(remain);
      if (remain === 0) finishRef.current();
    }, 100);
    return () => window.clearInterval(tick);
  }, [status, runId]);

  const onChange = (value) => {
    if (status !== "playing") return;
    setTyped(value);
    if (value === current) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
      setTyped("");
      setQueue((items) => {
        const rest = items.slice(1);
        return rest.length ? rest : shuffle(SPEED_LINES);
      });
      setFlash(`Cleared. Score ${scoreRef.current}. Rank: ${speedRank(scoreRef.current)}.`);
      return;
    }
    if (current.startsWith(value)) {
      setFlash("Keep going. The line is matching so far.");
      return;
    }
    setFlash("That character is off. Fix it to continue.");
  };

  if (status === "brief") {
    return (
      <FunBrief
        eyebrow="Speed ranking"
        title="Type real code under time"
        titleId="speed-title"
        lead="A 40-second coding sprint. Copy each line exactly. Your rank comes from how many lines you clear."
        rules={[
          "Press Start. A real code line appears above the input.",
          "Type the line exactly, including spaces, quotes, and symbols.",
          "A perfect line scores 1 and the next line appears. After 40 seconds the sprint ends.",
        ]}
        scoring="Score is lines cleared. Rank bands: Warm-up 0–3, Steady 4–7, Sharp 8–11, Ranked 12+. Higher is better. Restart starts a new 40-second sprint."
        best={best}
        startLabel="Start sprint"
        onStart={start}
        onBack={onBack}
      />
    );
  }

  return (
    <section className="fun-play" aria-labelledby="speed-title">
      <div className="fun-play-head">
        <div>
          <p className="eyebrow">Speed ranking</p>
          <h2 id="speed-title">Type real code under time</h2>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onBack}>Back to Fun Zone</button>
      </div>
      <FunHud
        progress={(left / ROUND_MS) * 100}
        items={[
          { label: "Time", value: `${(left / 1000).toFixed(1)}s` },
          { label: "Score", value: String(score) },
          { label: "Rank", value: speedRank(score) },
        ]}
      />
      <p className="fun-feedback" role="status">{status === "done" ? `Time. You cleared ${score} ${score === 1 ? "line" : "lines"}. Rank: ${speedRank(score)}.` : flash}</p>
      {status === "playing" && (
        <>
          <pre className="fun-code">{current}</pre>
          <label className="fun-type-label" htmlFor="speed-rank-input">Your typing</label>
          <input
            id="speed-rank-input"
            ref={inputRef}
            className={`fun-type-input ${typed && !current.startsWith(typed) ? "is-wrong" : ""}`}
            value={typed}
            onChange={(event) => onChange(event.target.value)}
            autoComplete="off"
            spellCheck="false"
          />
        </>
      )}
      {status === "done" && <p className="fun-scoreline">You cleared {score} {score === 1 ? "line" : "lines"}.</p>}
      <div className="fun-actions">
        <button type="button" className="btn btn-primary" onClick={start}>
          {status === "done" ? "Play again" : "Restart"}
        </button>
      </div>
    </section>
  );
};

export default SpeedRankGame;
