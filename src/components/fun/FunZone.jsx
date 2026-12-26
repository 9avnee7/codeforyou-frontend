import { useContext, useEffect, useState } from "react";
import { GlobalContext } from "../..";
import BugHuntGame from "./BugHuntGame";
import CodeBattle from "./CodeBattle";
import DailyGame from "./DailyGame";
import PredictGame from "./PredictGame";
import QuizGame from "./QuizGame";
import SpeedRankGame from "./SpeedRankGame";
import { fetchFunScores, formatBest, saveFunScore, todayKey } from "./funApi";
import "./fun.css";

const ACTIVITIES = [
  {
    id: "daily",
    kicker: "Today",
    title: "Daily challenge",
    what: "Five mixed drills: output prediction and bug finding. The set is the same for everyone on this date.",
    how: "Answer each item or press its number. You have 2 minutes.",
    scoring: "1 point per correct item. Best is out of 5.",
  },
  {
    id: "quiz",
    kicker: "Assessment",
    title: "Timed CS quiz",
    what: "Eight interview-style questions on algorithms, systems, and language rules.",
    how: "Pick an answer or press 1–4. Each question has 12 seconds.",
    scoring: "1 point per correct answer. Best is out of 8.",
  },
  {
    id: "battle",
    kicker: "Match",
    title: "Code battle",
    what: "Five JavaScript snippets against a practice rival. Predict the printed value.",
    how: "Ten seconds per round. Keys 1–4 pick an output. A timeout is a miss.",
    scoring: "Saved score is rounds you got right, out of 5.",
  },
  {
    id: "predict",
    kicker: "Sprint",
    title: "Output prediction",
    what: "Eight snippets. One 45-second clock. Read the code and name the output.",
    how: "Pick an output or press 1–4, then move to the next snippet.",
    scoring: "1 point per correct prediction. Best is out of 8.",
  },
  {
    id: "bughunt",
    kicker: "Review",
    title: "Bug hunt",
    what: "Six short functions. Each one hides a single broken line.",
    how: "Tap the buggy line or press its number. You have 90 seconds.",
    scoring: "1 point per correct find. Best is out of 6.",
  },
  {
    id: "speed",
    kicker: "Ranking",
    title: "Speed ranking",
    what: "Type real code lines exactly for 40 seconds. Rank comes from lines cleared.",
    how: "Copy spaces, quotes, and symbols. A perfect line scores and the next line appears.",
    scoring: "Score is lines cleared. Bands: Warm-up, Steady, Sharp, Ranked.",
  },
];

const FunZone = () => {
  const { accessToken } = useContext(GlobalContext);
  const [active, setActive] = useState("");
  const [scores, setScores] = useState({});
  const [scoreNote, setScoreNote] = useState("");

  useEffect(() => {
    let live = true;
    fetchFunScores(accessToken)
      .then((next) => {
        if (live) {
          setScores(next);
          setScoreNote("");
        }
      })
      .catch(() => {
        if (live) setScoreNote("Best scores will stay on this device until they can be saved.");
      });
    return () => {
      live = false;
    };
  }, [accessToken]);

  const record = async (game, score) => {
    setScores((previous) => {
      const current = previous[game] || { best: null, last: null, plays: 0 };
      const better = !Number.isFinite(current.best) || score > current.best;
      return {
        ...previous,
        [game]: {
          ...current,
          last: score,
          best: better ? score : current.best,
          plays: (current.plays || 0) + 1,
        },
      };
    });

    try {
      const saved = await saveFunScore(game, score, accessToken);
      setScores(saved);
      setScoreNote("Best scores are saved to your account.");
    } catch {
      setScoreNote("This run counted here. The saved best score could not be updated.");
    }
  };

  const back = () => setActive("");
  const bestFor = (id) => formatBest(id, scores);

  return (
    <div className="section fun-zone">
      {!active && (
        <>
          <p className="eyebrow">Fun Zone</p>
          <h1>Timed drills for coding practice.</h1>
          <p className="lead">
            Six replayable challenges. Each one lists the rules, the clock, and how scoring works. Best scores stay with your account.
          </p>
          {scoreNote && <p className="fun-note">{scoreNote}</p>}
          <div className="fun-desk">
            {ACTIVITIES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`fun-activity fun-activity-${item.id}`}
                onClick={() => setActive(item.id)}
              >
                <span className="fun-activity-kicker">{item.kicker}</span>
                <strong>{item.title}</strong>
                <span className="fun-activity-what">{item.what}</span>
                <span className="fun-activity-how"><b>How:</b> {item.how}</span>
                <span className="fun-activity-score"><b>Score:</b> {item.scoring}</span>
                <em>{item.id === "daily" ? `${todayKey()} · ${formatBest(item.id, scores)}` : formatBest(item.id, scores)}</em>
                <span className="fun-activity-cta">Read rules and start</span>
                <span className={`fun-motif fun-motif-${item.id}`} aria-hidden="true">
                  {item.id === "daily" && <i>{todayKey()}</i>}
                  {item.id === "quiz" && <><i>O(log n)</i><i>GET</i><i>JOIN</i></>}
                  {item.id === "battle" && <><i>You</i><i>VS</i><i>Rival</i></>}
                  {item.id === "predict" && <i>{'console.log(typeof null)'}</i>}
                  {item.id === "bughunt" && <i>items[items.length]</i>}
                  {item.id === "speed" && <i>const unique = [...new Set(items)]</i>}
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {active === "quiz" && <QuizGame onScore={record} onBack={back} best={bestFor("quiz")} />}
      {active === "battle" && <CodeBattle onScore={record} onBack={back} best={bestFor("battle")} />}
      {active === "predict" && <PredictGame onScore={record} onBack={back} best={bestFor("predict")} />}
      {active === "bughunt" && <BugHuntGame onScore={record} onBack={back} best={bestFor("bughunt")} />}
      {active === "speed" && <SpeedRankGame onScore={record} onBack={back} best={bestFor("speed")} />}
      {active === "daily" && <DailyGame onScore={record} onBack={back} best={bestFor("daily")} />}
    </div>
  );
};

export default FunZone;
