/* eslint-disable react/prop-types */
const FunHud = ({ items, progress }) => (
  <div className="fun-hud">
    <dl className="fun-hud-stats">
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
    {Number.isFinite(progress) && (
      <div className="fun-progress" aria-hidden="true">
        <span style={{ width: `${Math.max(0, Math.min(100, progress))}%` }} />
      </div>
    )}
  </div>
);

export default FunHud;
