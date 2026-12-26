/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import FunBrief from "./FunBrief";
import FunHud from "./FunHud";
import { loadQuiz } from "./funApi";

const QUESTION_MS = 12000;
const COUNT = 8;

const QuizGame = ({ onScore, onBack, best }) => {
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState("");
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(QUESTION_MS);
  const [status, setStatus] = useState("brief");
  const saved = useRef(false);
  const locked = useRef(false);
  const chooseRef = useRef(() => {});

  const start = async () => {
    saved.current = false;
    locked.current = false;
    setStatus("loading");
    setIndex(0);
    setPicked("");
    setScore(0);
    setLeft(QUESTION_MS);
    const loaded = await loadQuiz(COUNT);
    setQuestions(loaded.questions);
    setStatus("playing");
  };

  const current = questions[index];

  const choose = (choice) => {
    if (status !== "playing" || locked.current || !current) return;
    locked.current = true;
    setPicked(choice || "timeout");
    if (choice === current.correct) setScore((value) => value + 1);
  };
  chooseRef.current = choose;

  const next = () => {
    if (!picked) return;
    if (index + 1 >= questions.length) {
      setStatus("done");
      if (!saved.current) {
        saved.current = true;
        onScore("quiz", score);
      }
      return;
    }
    locked.current = false;
    setIndex((value) => value + 1);
    setPicked("");
    setLeft(QUESTION_MS);
  };

  useEffect(() => {
    if (status !== "playing" || picked) return undefined;
    const started = Date.now();
    const tick = window.setInterval(() => {
      const remain = Math.max(0, QUESTION_MS - (Date.now() - started));
      setLeft(remain);
      if (remain === 0) chooseRef.current("");
    }, 100);
    return () => window.clearInterval(tick);
  }, [status, index, picked]);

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
        eyebrow="Timed quiz"
        title="CS assessment"
        titleId="quiz-title"
        lead="Eight interview-style questions on algorithms, systems, and language rules. Each question is on a 12-second clock."
        rules={[
          "Read the question, then pick one answer or press keys 1–4.",
          "You have 12 seconds per question. A timeout counts as a miss.",
          "After you answer, the round locks and shows the correct choice. Press Next or Enter to continue.",
        ]}
        scoring="Each correct answer is worth 1 point. Your saved score is out of 8. Higher is better. Play again starts a new set."
        best={best}
        startLabel="Start quiz"
        onStart={start}
        onBack={onBack}
      />
    );
  }

  return (
    <section className="fun-play" aria-labelledby="quiz-title">
      <div className="fun-play-head">
        <div>
          <p className="eyebrow">Timed quiz</p>
          <h2 id="quiz-title">CS assessment</h2>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onBack}>Back to Fun Zone</button>
      </div>

      {status === "loading" && <p className="fun-note">Loading questions…</p>}

      {status === "playing" && current && (
        <>
          <FunHud
            progress={(left / QUESTION_MS) * 100}
            items={[
              { label: "Question", value: `${index + 1} / ${questions.length}` },
              { label: "Time", value: `${(left / 1000).toFixed(1)}s` },
              { label: "Score", value: `${score}` },
            ]}
          />
          <p className="fun-prompt">{current.question}</p>
          <div className="fun-choices" role="group" aria-label="Answers">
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
                  {picked && choice === current.correct && <em>Correct</em>}
                  {picked && choice === picked && choice !== current.correct && <em>Your pick</em>}
                </button>
              );
            })}
          </div>
          {picked && (
            <div className={`fun-feedback ${picked === current.correct ? "is-right" : "is-wrong"}`} role="status">
              <p>
                {picked === current.correct
                  ? "Correct. That answer scores 1 point."
                  : picked === "timeout"
                    ? `Time ran out. The answer is ${current.correct}.`
                    : `Wrong. The answer is ${current.correct}.`}
              </p>
              <button type="button" className="btn btn-primary" onClick={next}>
                {index + 1 >= questions.length ? "See score" : "Next question"}
              </button>
            </div>
          )}
        </>
      )}

      {status === "done" && (
        <div className="fun-end">
          <p className="fun-scoreline">You scored {score} of {questions.length}.</p>
          <p className="fun-note">Saved score is correct answers only. Speed is shown during the round, not added to the score.</p>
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

export default QuizGame;
