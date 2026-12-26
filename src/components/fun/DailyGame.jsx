/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import FunBrief from "./FunBrief";
import FunHud from "./FunHud";
import { loadDaily } from "./funApi";

const ROUND_MS = 120000;
const COUNT = 5;

const DailyGame = ({ onScore, onBack, best }) => {
  const [pack, setPack] = useState({ key: "", items: [] });
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState("");
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(ROUND_MS);
  const [status, setStatus] = useState("brief");
  const [runId, setRunId] = useState(0);
  const saved = useRef(false);
  const scoreRef = useRef(0);
  const finishRef = useRef(() => {});

  const current = pack.items[index];

  finishRef.current = () => {
    setStatus("done");
    if (!saved.current) {
      saved.current = true;
      onScore("daily", scoreRef.current);
    }
  };

  const start = () => {
    saved.current = false;
    scoreRef.current = 0;
    setPack(loadDaily());
    setIndex(0);
    setPicked("");
    setScore(0);
    setLeft(ROUND_MS);
    setStatus("playing");
    setRunId((value) => value + 1);
  };

  const choose = (choice) => {
    if (status !== "playing" || picked !== "" || !current) return;
    setPicked(String(choice));
    const correct = current.kind === "output" ? choice === current.correct : Number(choice) === current.bug;
    if (correct) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
    }
  };

  const next = () => {
    if (picked === "") return;
    if (index + 1 >= pack.items.length) {
      finishRef.current();
      return;
    }
    setIndex((value) => value + 1);
    setPicked("");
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
      if (event.key === "Enter" && picked !== "") next();
      if (picked !== "") return;
      const slot = Number(event.key);
      if (current?.kind === "output" && slot >= 1 && slot <= current.choices.length) choose(current.choices[slot - 1]);
      if (current?.kind === "bug" && slot >= 1 && slot <= current.lines.length) choose(slot - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const today = loadDaily().key;

  if (status === "brief") {
    return (
      <FunBrief
        eyebrow="Daily challenge"
        title={`Today’s set · ${today}`}
        titleId="daily-title"
        lead="Five mixed drills, the same set for everyone on this date: output prediction and bug finding. Two minutes on the clock."
        rules={[
          "Start the daily set. Each item is either an output prediction or a bug hunt.",
          "Pick an answer or press the matching number. A correct item scores 1.",
          "You have 2 minutes. Timeout ends the set. Replay uses the same daily items.",
        ]}
        scoring="Score is correct items, out of 5. Higher is better. Best score stays on your account. The set itself changes each date."
        best={best}
        startLabel="Start daily challenge"
        onStart={start}
        onBack={onBack}
      />
    );
  }

  return (
    <section className="fun-play" aria-labelledby="daily-title">
      <div className="fun-play-head">
        <div>
          <p className="eyebrow">Daily challenge</p>
          <h2 id="daily-title">Today’s set · {pack.key || today}</h2>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onBack}>Back to Fun Zone</button>
      </div>

      {(status === "playing" || status === "done") && (
        <FunHud
          progress={(left / ROUND_MS) * 100}
          items={[
            { label: "Item", value: `${Math.min(index + 1, pack.items.length || COUNT)} / ${COUNT}` },
            { label: "Time", value: `${Math.ceil(left / 1000)}s` },
            { label: "Score", value: String(score) },
          ]}
        />
      )}

      {status === "playing" && current?.kind === "output" && (
        <>
          <p className="fun-prompt">{current.prompt}</p>
          <pre className="fun-code">{current.code}</pre>
          <div className="fun-choices" role="group" aria-label="Outputs">
            {current.choices.map((choice, choiceIndex) => {
              const state = !picked ? "" : choice === current.correct ? "is-right" : choice === picked ? "is-wrong" : "";
              return (
                <button
                  key={choice}
                  type="button"
                  className={`fun-choice ${state}`}
                  onClick={() => choose(choice)}
                  disabled={Boolean(picked)}
                >
                  <span>{choiceIndex + 1}</span>
                  {choice}
                  {picked && choice === current.correct && <em>Output</em>}
                  {picked && choice === picked && choice !== current.correct && <em>Your pick</em>}
                </button>
              );
            })}
          </div>
        </>
      )}

      {status === "playing" && current?.kind === "bug" && (
        <>
          <p className="fun-prompt">{current.prompt}</p>
          <div className="fun-bug-lines" role="group" aria-label="Code lines">
            {current.lines.map((line, lineIndex) => {
              const pickedIndex = picked === "" ? null : Number(picked);
              const state = pickedIndex === null
                ? ""
                : lineIndex === current.bug
                  ? "is-right"
                  : lineIndex === pickedIndex
                    ? "is-wrong"
                    : "";
              return (
                <button
                  key={`${line}-${lineIndex}`}
                  type="button"
                  className={`fun-bug-line ${state}`}
                  onClick={() => choose(lineIndex)}
                  disabled={picked !== ""}
                >
                  <span>{lineIndex + 1}</span>
                  <code>{line}</code>
                  {pickedIndex !== null && lineIndex === current.bug && <em>Bug</em>}
                  {pickedIndex === lineIndex && lineIndex !== current.bug && <em>Your pick</em>}
                </button>
              );
            })}
          </div>
        </>
      )}

      {status === "playing" && picked !== "" && current && (
        <div
          className={`fun-feedback ${
            (current.kind === "output" ? picked === current.correct : Number(picked) === current.bug)
              ? "is-right"
              : "is-wrong"
          }`}
          role="status"
        >
          <p>
            {current.kind === "output"
              ? (picked === current.correct ? "Correct. +1." : `Wrong. The output is ${current.correct}.`)
              : (Number(picked) === current.bug ? `Correct. +1. ${current.explain}` : `Not that line. ${current.explain}`)}
          </p>
          <button type="button" className="btn btn-primary" onClick={next}>
            {index + 1 >= pack.items.length ? "See score" : "Next item"}
          </button>
        </div>
      )}

      {status === "done" && (
        <div className="fun-end">
          <p className="fun-scoreline">Daily score: {score} of {COUNT}.</p>
          <p className="fun-note">{left === 0 ? "Time ran out." : "Set complete."} Replay keeps today’s same five items.</p>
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

export default DailyGame;
