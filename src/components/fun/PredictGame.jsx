/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import FunBrief from "./FunBrief";
import FunHud from "./FunHud";
import { loadPredict } from "./funApi";

const ROUND_MS = 45000;
const COUNT = 8;

const PredictGame = ({ onScore, onBack, best }) => {
  const [items, setItems] = useState([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState("");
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
      onScore("predict", scoreRef.current);
    }
  };

  const start = () => {
    saved.current = false;
    scoreRef.current = 0;
    setItems(loadPredict(COUNT));
    setIndex(0);
    setPicked("");
    setScore(0);
    setLeft(ROUND_MS);
    setStatus("playing");
    setRunId((value) => value + 1);
  };

  const choose = (choice) => {
    if (status !== "playing" || picked || !current) return;
    setPicked(choice);
    if (choice === current.correct) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
    }
  };

  const next = () => {
    if (!picked) return;
    if (index + 1 >= items.length) {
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
      if (event.key === "Enter" && picked) next();
      if (picked) return;
      const slot = Number(event.key);
      if (slot >= 1 && slot <= (current?.choices.length || 0)) choose(current.choices[slot - 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (status === "brief") {
    return (
      <FunBrief
        eyebrow="Output sprint"
        title="Timed output prediction"
        titleId="predict-title"
        lead="Eight JavaScript snippets. One 45-second clock. Predict the printed value as fast as you can."
        rules={[
          "Read the snippet, then pick the output or press keys 1–4.",
          "A correct pick scores 1. After feedback, press Next or Enter for the next snippet.",
          "When 45 seconds run out, the sprint ends. Unanswered snippets score nothing.",
        ]}
        scoring="Score is correct predictions, out of 8. Higher is better. Restart starts a new 45-second sprint."
        best={best}
        startLabel="Start sprint"
        onStart={start}
        onBack={onBack}
      />
    );
  }

  return (
    <section className="fun-play" aria-labelledby="predict-title">
      <div className="fun-play-head">
        <div>
          <p className="eyebrow">Output sprint</p>
          <h2 id="predict-title">Timed output prediction</h2>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onBack}>Back to Fun Zone</button>
      </div>

      {(status === "playing" || status === "done") && (
        <FunHud
          progress={(left / ROUND_MS) * 100}
          items={[
            { label: "Snippet", value: `${Math.min(index + 1, items.length || COUNT)} / ${COUNT}` },
            { label: "Time", value: `${(left / 1000).toFixed(1)}s` },
            { label: "Score", value: String(score) },
          ]}
        />
      )}

      {status === "playing" && current && (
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
          {picked && (
            <div className={`fun-feedback ${picked === current.correct ? "is-right" : "is-wrong"}`} role="status">
              <p>
                {picked === current.correct ? "Correct. +1." : `Wrong. The output is ${current.correct}.`}
              </p>
              <button type="button" className="btn btn-primary" onClick={next}>
                {index + 1 >= items.length ? "See score" : "Next snippet"}
              </button>
            </div>
          )}
        </>
      )}

      {status === "done" && (
        <div className="fun-end">
          <p className="fun-scoreline">You predicted {score} of {COUNT}.</p>
          <p className="fun-note">{left === 0 ? "Time ran out." : "Sprint complete."} Saved score is correct predictions only.</p>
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

export default PredictGame;
