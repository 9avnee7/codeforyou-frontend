/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import FunBrief from "./FunBrief";
import FunHud from "./FunHud";
import { loadBattle } from "./funApi";

const ROUND_MS = 10000;
const ROUNDS = 5;

const CodeBattle = ({ onScore, onBack, best }) => {
  const [rounds, setRounds] = useState([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState("");
  const [you, setYou] = useState(0);
  const [rival, setRival] = useState(0);
  const [rivalPick, setRivalPick] = useState("");
  const [left, setLeft] = useState(ROUND_MS);
  const [status, setStatus] = useState("brief");
  const saved = useRef(false);
  const locked = useRef(false);
  const settleRef = useRef(() => {});

  const start = () => {
    saved.current = false;
    locked.current = false;
    setRounds(loadBattle(ROUNDS));
    setIndex(0);
    setPicked("");
    setYou(0);
    setRival(0);
    setRivalPick("");
    setLeft(ROUND_MS);
    setStatus("playing");
  };

  const current = rounds[index];

  const settle = (choice) => {
    if (locked.current || !current) return;
    locked.current = true;
    const yours = choice === current.correct;
    const rivalAnswer = Math.random() < 0.58
      ? current.correct
      : current.choices.find((item) => item !== current.correct) || current.correct;
    const theirs = rivalAnswer === current.correct;
    setPicked(choice || "timeout");
    setRivalPick(rivalAnswer);
    if (yours) setYou((value) => value + 1);
    if (theirs) setRival((value) => value + 1);
  };
  settleRef.current = settle;

  useEffect(() => {
    if (status !== "playing" || picked) return undefined;
    setLeft(ROUND_MS);
    const started = Date.now();
    const tick = window.setInterval(() => {
      const remain = Math.max(0, ROUND_MS - (Date.now() - started));
      setLeft(remain);
      if (remain === 0) settleRef.current("");
    }, 100);
    return () => window.clearInterval(tick);
  }, [status, index, picked]);

  const next = () => {
    if (!picked) return;
    if (index + 1 >= rounds.length) {
      setStatus("done");
      if (!saved.current) {
        saved.current = true;
        onScore("battle", you);
      }
      return;
    }
    locked.current = false;
    setIndex((value) => value + 1);
    setPicked("");
    setRivalPick("");
  };

  useEffect(() => {
    if (status !== "playing") return undefined;
    const onKey = (event) => {
      if (event.key === "Enter" && picked) next();
      if (picked) return;
      const slot = Number(event.key);
      if (slot >= 1 && slot <= (current?.choices.length || 0)) settle(current.choices[slot - 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const resultLine = () => {
    if (you > rival) return "You win the battle.";
    if (you < rival) return "Rival takes this one.";
    return "The battle ends in a draw.";
  };

  if (status === "brief") {
    return (
      <FunBrief
        eyebrow="Code battle"
        title="Beat the rival"
        titleId="battle-title"
        lead="Five timed output rounds against a practice rival. Read the snippet, then pick what it prints before the clock hits zero."
        rules={[
          "Each round shows one JavaScript snippet and four possible outputs.",
          "You have 10 seconds. Keys 1–4 also pick an answer.",
          "If time runs out, the round is a miss. Then both answers and the real output appear.",
        ]}
        scoring="Your saved score is how many rounds you got right, out of 5. The rival is a practice opponent. Higher is better. Restart starts a new match."
        best={best}
        startLabel="Start battle"
        onStart={start}
        onBack={onBack}
      />
    );
  }

  return (
    <section className="fun-play" aria-labelledby="battle-title">
      <div className="fun-play-head">
        <div>
          <p className="eyebrow">Code battle</p>
          <h2 id="battle-title">Beat the rival</h2>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onBack}>Back to Fun Zone</button>
      </div>

      {status === "playing" && current && (
        <>
          <FunHud
            progress={(left / ROUND_MS) * 100}
            items={[
              { label: "Round", value: `${index + 1} / ${rounds.length}` },
              { label: "Time", value: `${(left / 1000).toFixed(1)}s` },
              { label: "You", value: String(you) },
              { label: "Rival", value: String(rival) },
            ]}
          />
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
                  onClick={() => settle(choice)}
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
                {picked === current.correct ? "You got it. +1 round." : picked === "timeout" ? "Time ran out. This round is a miss." : "Not this time."}
                {" "}Rival answered {rivalPick}. The output is {current.correct}.
              </p>
              <button type="button" className="btn btn-primary" onClick={next}>
                {index + 1 >= rounds.length ? "See result" : "Next round"}
              </button>
            </div>
          )}
        </>
      )}

      {status === "done" && (
        <div className="fun-end">
          <p className="fun-scoreline">{resultLine()}</p>
          <p className="fun-note">You got {you} of {ROUNDS} rounds right. Rival got {rival}. Your saved score is {you}.</p>
        </div>
      )}

      {(status === "playing" || status === "done") && (
        <div className="fun-actions">
          <button type="button" className="btn btn-primary" onClick={start}>
            {status === "done" ? "Play again" : "Restart"}
          </button>
        </div>
      )}
    </section>
  );
};

export default CodeBattle;
