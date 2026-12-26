import { useContext, useState } from "react";
import { motion } from "framer-motion";
import { GlobalContext } from "../../index";

const PREVIEW = 8;

const BarchartComponent = () => {
  const { topicWiseAnalysisData } = useContext(GlobalContext);
  const [expanded, setExpanded] = useState(false);

  // The overall view holds the same topic once per platform, so add those together.
  const totals = new Map();
  (topicWiseAnalysisData || []).forEach((category) => {
    category.topics?.forEach(({ topicName, problemCount }) => {
      const key = topicName.toLowerCase();
      const entry = totals.get(key) || { name: topicName, count: 0 };
      entry.count += problemCount || 0;
      totals.set(key, entry);
    });
  });
  const topics = [...totals.values()].sort((a, b) => b.count - a.count);
  const largest = topics[0]?.count || 1;

  return (
    <>
      <h3 className="awardHeading">Topics</h3>
      {topics.length === 0 ? (
        <p className="form-status">No topic breakdown for this platform yet.</p>
      ) : (
        <ul className="bar-list">
          {topics.slice(0, expanded ? undefined : PREVIEW).map((topic, index) => (
            <li key={topic.name}>
              {topic.name}
              <span>
                <motion.i
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: topic.count / largest }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: (index % PREVIEW) * 0.04, ease: [0.22, 1, 0.36, 1] }}
                />
              </span>
              <b>{topic.count}</b>
            </li>
          ))}
        </ul>
      )}
      {topics.length > PREVIEW && (
        <button type="button" className="btn btn-secondary" onClick={() => setExpanded(!expanded)}>
          {expanded ? "Show fewer" : `Show all ${topics.length}`}
        </button>
      )}
    </>
  );
};

export default BarchartComponent;
