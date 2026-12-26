/* eslint-disable react/prop-types */
import { useContext, useEffect, useRef, useState } from "react";
import CalendarHeatmap from "react-calendar-heatmap";
import { subDays } from "date-fns";
import "chart.js/auto";
import { Doughnut } from "react-chartjs-2";
import { motion, useReducedMotion } from "framer-motion";
import { GlobalContext } from "../../../index";
import BarchartComponent from "../../charts/barChart";
import AddProfile from "../../addProfile/addProfile";
import ApexChart from "../../contestChart/contestAreaChart";
import PinnedProjects from "../../projects/PinnedProjects";
import { CountUp } from "../../motion/interactions";
import BadgeImage from "../../badges/BadgeImage";
import { cssToken, useThemeName } from "../../../lib/theme";
import DashboardCustomize from "../DashboardCustomize";
import { DEFAULT_DASHBOARD_PREFS } from "../../../lib/dashboardPrefs";

const BADGE_PREVIEW = 6;

const badgeLabel = (name = "") => name.split("-").flatMap((part, index, parts) => (
  index < parts.length - 1 ? [part, "-", <wbr key={`${part}-${index}`} />] : [part]
));
const chartColors = () => [
  cssToken("--accent", "#d6ff4a"),
  cssToken("--forest", "#8ee0b0"),
  cssToken("--gold", "#f0c36a"),
  cssToken("--danger", "#ff8b80"),
  cssToken("--ink-soft", "#c9c4b6"),
];

const heatClass = (value) => {
  if (!value?.count) return "color-empty";
  if (value.count <= 2) return "color-scale-1";
  if (value.count <= 4) return "color-scale-2";
  if (value.count <= 6) return "color-scale-3";
  return "color-scale-4";
};

const formatDay = (date) => new Date(date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const RightPane = ({ prefs = DEFAULT_DASHBOARD_PREFS, onCustomize }) => {
  const {
    platformNameToDisplay, badges, submissionCalendar, currentStreak, longestStreak, totalActiveDays,
    difficultyWiseAnalysis, codeforcesContestDetails, rightPaneLoading, userInfo, totalProblemsSolved,
  } = useContext(GlobalContext);
  const [allBadges, setAllBadges] = useState(false);
  const [hoveredDay, setHoveredDay] = useState(null);
  const heatmap = useRef(null);
  const reduceMotion = useReducedMotion();
  useThemeName();
  const colors = chartColors();
  const today = new Date();

  const ready = !rightPaneLoading && userInfo?.userData?.platformDetails?.length > 0;

  // On phones the year scrolls sideways; start at the recent end.
  useEffect(() => {
    if (ready && heatmap.current) heatmap.current.scrollLeft = heatmap.current.scrollWidth;
  }, [ready, platformNameToDisplay]);

  if (rightPaneLoading) return <div className="page-fallback">Loading platform stats…</div>;
  if (!ready) return <AddProfile />;

  const awards = badges || [];
  const difficulty = (difficultyWiseAnalysis || []).filter((item) => item.QCategory.toLowerCase() !== "all" && item.QCounts > 0);
  const submissions = (submissionCalendar || []).reduce((sum, day) => sum + (Number(day.count) || 0), 0);
  const contests = codeforcesContestDetails || [];

  const rise = (delay = 0) => (reduceMotion ? {} : {
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] },
  });

  return (
    <div className="rightCodingStats" key={platformNameToDisplay}>
      <div className="dash-head">
        <motion.h2 {...rise(0)}>{platformNameToDisplay}</motion.h2>
        {onCustomize ? <DashboardCustomize prefs={prefs} onChange={onCustomize} /> : null}
      </div>

      <div className="stats-row">
        <motion.div className="stat-card" {...rise(0.05)}>
          <div className="statHeading">Problems solved</div>
          <div className="statValue"><CountUp value={totalProblemsSolved ?? 0} /></div>
        </motion.div>
        <motion.div className="stat-card" {...rise(0.1)}>
          <div className="statHeading">Active days</div>
          <div className="statValue"><CountUp value={totalActiveDays ?? 0} /></div>
        </motion.div>
      </div>

      <motion.div className="stat-card" {...rise(0.14)}>
        <div className="streak-row">
          <div>{submissions.toLocaleString()} submissions</div>
          <div>Max streak: <strong>{longestStreak ?? 0}</strong></div>
          <div>Current streak: <strong>{currentStreak ?? 0}</strong></div>
        </div>
        <div className="heatmap-scroll swipe-x" ref={heatmap} role="region" aria-label="Year of activity" onPointerLeave={() => setHoveredDay(null)}>
          <div>
            <CalendarHeatmap
              startDate={subDays(today, 365)}
              endDate={today}
              values={submissionCalendar || []}
              classForValue={heatClass}
              gutterSize={3}
              onMouseOver={(_, value) => setHoveredDay(value?.date ? value : null)}
              onClick={(value) => setHoveredDay(value?.date ? value : null)}
            />
          </div>
        </div>
        <p className="heatmap-readout" aria-hidden="true">
          {hoveredDay ? `${formatDay(hoveredDay.date)}: ${hoveredDay.count || 0} submissions` : "Pick a day to see its count"}
        </p>
      </motion.div>

      <div className="stats-row-secondary">
        {prefs.awards && awards.length > 0 && (
          <motion.section className={`awardsSection${allBadges ? " is-expanded" : ""}`} {...rise(0.18)}>
            <h3 className="awardHeading">Awards ({awards.length})</h3>
            <div className="awardsWrapper">
              {awards.slice(0, allBadges ? undefined : BADGE_PREVIEW).map(({ badgeLink, badgeDate, badgeName }, index) => (
                <motion.div
                  key={`${badgeName}-${index}`}
                  className="individualAward"
                  {...(reduceMotion ? {} : { initial: { opacity: 0, scale: 0.92 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 0.28, delay: Math.min(index, 8) * 0.03 } })}
                >
                  <BadgeImage src={badgeLink} />
                  <p>{badgeLabel(badgeName)}</p>
                  {badgeDate ? <div>{badgeDate.split("T")[0]}</div> : null}
                </motion.div>
              ))}
            </div>
            {awards.length > BADGE_PREVIEW && (
              <button type="button" className="btn btn-secondary" onClick={() => setAllBadges(!allBadges)}>
                {allBadges ? "Show fewer" : `Show all ${awards.length}`}
              </button>
            )}
          </motion.section>
        )}

        {prefs.difficulty && (
        <motion.section className="problemsStats" {...rise(0.22)}>
          <h3 className="awardHeading">Difficulty</h3>
          {difficulty.length === 0 ? (
            <p className="form-status">No difficulty breakdown for this platform.</p>
          ) : (
            <div className="problem-split">
              <div className="problem-ring">
                <Doughnut
                  data={{
                    labels: difficulty.map((item) => item.QCategory),
                    datasets: [{ data: difficulty.map((item) => item.QCounts), backgroundColor: colors, borderWidth: 0, borderRadius: 4, spacing: 3, hoverOffset: 6 }],
                  }}
                  options={{
                    cutout: "78%",
                    layout: { padding: 6 },
                    maintainAspectRatio: false,
                    animation: reduceMotion ? false : { duration: 700 },
                    plugins: { legend: { display: false }, tooltip: { enabled: false } },
                  }}
                />
                <div><strong>{difficulty.reduce((sum, item) => sum + item.QCounts, 0)}</strong><small>graded</small></div>
              </div>
              <ul className="problem-legend">
                {difficulty.map((item, index) => (
                  <li key={item.QCategory}><i style={{ background: colors[index % colors.length] }} />{item.QCategory}<b>{item.QCounts}</b></li>
                ))}
              </ul>
            </div>
          )}
        </motion.section>
        )}
      </div>

      {prefs.contests && (
      <motion.section className="third-row" {...rise(0.26)}>
        {contests.length > 0
          ? <ApexChart contestDetails={{ codeforcesContestDetails: contests }} />
          : <p className="form-status">No contest rating history is saved for this view yet. Codeforces, CodeChef and AtCoder ratings show up here.</p>}
      </motion.section>
      )}

      {prefs.topics && (
      <motion.section className="third-row" {...rise(0.3)}>
        <BarchartComponent />
      </motion.section>
      )}

      {prefs.projects && <PinnedProjects />}
    </div>
  );
};

export default RightPane;
