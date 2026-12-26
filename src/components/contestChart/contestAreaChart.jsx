/* eslint-disable react/prop-types */
import ReactApexChart from "react-apexcharts";
import { useReducedMotion } from "framer-motion";
import { cssToken, useThemeName } from "../../lib/theme";

const ApexChart = ({ contestDetails }) => {
  const reduceMotion = useReducedMotion();
  const theme = useThemeName();
  const contests = contestDetails.codeforcesContestDetails || [];
  const ratings = contests.map((contest) => contest.rating);
  const light = theme === "paper" || theme === "cartoon";

  const options = {
    chart: {
      type: "area",
      background: "transparent",
      foreColor: cssToken("--ink-soft", "#c9c4b6"),
      fontFamily: cssToken("--font-body", "IBM Plex Sans, sans-serif"),
      toolbar: { show: false },
      zoom: { enabled: false },
      animations: { enabled: !reduceMotion },
    },
    theme: { mode: light ? "light" : "dark" },
    colors: [cssToken("--accent", "#d6ff4a")],
    dataLabels: { enabled: false },
    stroke: { curve: "smooth", width: 3 },
    fill: { type: "gradient", gradient: { opacityFrom: 0.35, opacityTo: 0 } },
    grid: { borderColor: cssToken("--chart-grid", "#2f3a29") },
    xaxis: {
      categories: contests.map((contest) => contest.contestName),
      labels: { show: false },
      axisTicks: { show: false },
      axisBorder: { show: false },
      tooltip: { enabled: false },
    },
    yaxis: { labels: { formatter: (value) => Math.round(value) } },
  };

  return (
    <>
      <h3 className="awardHeading">Contest rating</h3>
      <dl className="contest-summary">
        <div><dt>Contests</dt><dd>{contests.length}</dd></div>
        <div><dt>Current</dt><dd>{ratings.at(-1)}</dd></div>
        <div><dt>Peak</dt><dd>{Math.max(...ratings)}</dd></div>
      </dl>
      <ReactApexChart options={options} series={[{ name: "Rating", data: ratings }]} type="area" height={280} />
    </>
  );
};

export default ApexChart;
