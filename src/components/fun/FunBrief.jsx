/* eslint-disable react/prop-types */
const FunBrief = ({
  eyebrow,
  title,
  titleId,
  lead,
  rules,
  scoring,
  best,
  startLabel,
  onStart,
  onBack,
  extra,
}) => (
  <section className="fun-play fun-brief" aria-labelledby={titleId}>
    <div className="fun-play-head">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={titleId}>{title}</h2>
      </div>
      <button type="button" className="btn btn-secondary" onClick={onBack}>Back to Fun Zone</button>
    </div>
    <p className="fun-brief-lead">{lead}</p>
    <div className="fun-brief-grid">
      <div>
        <h3>How to play</h3>
        <ol className="fun-rules">
          {rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ol>
      </div>
      <div>
        <h3>Scoring</h3>
        <p className="fun-score-copy">{scoring}</p>
        {best && <p className="fun-best">Best so far: {best}</p>}
        {extra}
      </div>
    </div>
    <div className="fun-actions">
      <button type="button" className="btn btn-primary" onClick={onStart}>{startLabel}</button>
    </div>
  </section>
);

export default FunBrief;
