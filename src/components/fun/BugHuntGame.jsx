/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import FunBrief from "./FunBrief";
import FunHud from "./FunHud";
import { loadBugHunt } from "./funApi";

const ROUND_MS = 90000;
const COUNT = 6;

const BugHuntGame = ({ onScore, onBack, best }) => {
  const [items, setItems] = useState([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(ROUND_MS);
  const [status, setStatus] = useState("brief");
  const [runId, setRunId] = useState(0);
  const saved = useRef(false);
  const scoreRef = useRef(0);
  const finishRef = useRef(() => {});

  const current = items[index];

  finishRef.current = () => {
    setStatus("done");
    if (!saved.current) {
      saved.current = true;
      onScore("bughunt", scoreRef.current);
    }
  };

  const start = () => {
    saved.current = false;
    scoreRef.current = 0;
    setItems(loadBugHunt(COUNT));
    setIndex(0);
    setPicked(null);
    setScore(0);
    setLeft(ROUND_MS);
    setStatus("playing");
    setRunId((value) => value + 1);
  };

  const choose = (lineIndex) => {
    if (status !== "playing" || picked !== null || !current) return;
    setPicked(lineIndex);
    if (lineIndex === current.bug) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
    }
  };

  const next = () => {
    if (picked === null) return;
    if (index + 1 >= items.length) {
      finishRef.current();
      return;
    }
    setIndex((value) => value + 1);
    setPicked(null);
  };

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

  useEffect(() => {
    if (status !== "playing") return undefined;
    const onKey = (event) => {
      if (event.key === "Enter" && picked !== null) next();
      if (picked !== null) return;
      const slot = Number(event.key);
      if (slot >= 1 && slot <= (current?.lines.length || 0)) choose(slot - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (status === "brief") {
    return (
      <FunBrief
        eyebrow="Bug hunt"
        title="Find the broken line"
        titleId="bughunt-title"
        lead="Six short functions hide one bug each. Read the intent, then tap the line that is wrong."
        rules={[
          "Each puzzle states what the code should do, then shows numbered lines.",
          "Tap the buggy line or press its number. A correct find scores 1.",
          "You have 90 seconds for the set. Timeout ends the hunt.",
        ]}
        scoring="Score is correct finds, out of 6. Higher is better. Restart starts a new set."
        best={best}
        startLabel="Start bug hunt"
        onStart={start}
        onBack={onBack}
      />
    );
  }

  return (
    <section className="fun-play" aria-labelledby="bughunt-title">
      <div className="fun-play-head">
        <div>
          <p className="eyebrow">Bug hunt</p>
          <h2 id="bughunt-title">Find the broken line</h2>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onBack}>Back to Fun Zone</button>
      </div>

      {(status === "playing" || status === "done") && (
        <FunHud
          progress={(left / ROUND_MS) * 100}
          items={[
            { label: "Puzzle", value: `${Math.min(index + 1, items.length || COUNT)} / ${COUNT}` },
            { label: "Time", value: `${(left / 1000).toFixed(1)}s` },
            { label: "Score", value: String(score) },
          ]}
        />
      )}

      {status === "playing" && current && (
        <>
          <p className="fun-prompt">{current.prompt}</p>
          <div className="fun-bug-lines" role="group" aria-label="Code lines">
            {current.lines.map((line, lineIndex) => {
              const state = picked === null
                ? ""
                : lineIndex === current.bug
                  ? "is-right"
                  : lineIndex === picked
                    ? "is-wrong"
                    : "";
              return (
                <button
                  key={`${line}-${lineIndex}`}
                  type="button"
                  className={`fun-bug-line ${state}`}
                  onClick={() => choose(lineIndex)}
                  disabled={picked !== null}
                >
                  <span>{lineIndex + 1}</span>
                  <code>{line}</code>
                  {picked !== null && lineIndex === current.bug && <em>Bug</em>}
                  {picked === lineIndex && lineIndex !== current.bug && <em>Your pick</em>}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div className={`fun-feedback ${picked === current.bug ? "is-right" : "is-wrong"}`} role="status">
              <p>
                {picked === current.bug ? "Correct. +1. " : "Not that line. "}
                {current.explain}
              </p>
              <button type="button" className="btn btn-primary" onClick={next}>
                {index + 1 >= items.length ? "See score" : "Next puzzle"}
              </button>
            </div>
          )}
        </>
      )}

      {status === "done" && (
        <div className="fun-end">
          <p className="fun-scoreline">You found {score} of {COUNT} bugs.</p>
          <p className="fun-note">{left === 0 ? "Time ran out." : "Hunt complete."} Saved score is correct finds only.</p>
        </div>
      )}

      {status !== "brief" && (
        <div className="fun-actions">
          <button type="button" className="btn btn-primary" onClick={start}>
            {status === "done" ? "Play again" : "Restart"}
          </button>
        </div>
      )}
    </section>
  );
};

export default BugHuntGame;
