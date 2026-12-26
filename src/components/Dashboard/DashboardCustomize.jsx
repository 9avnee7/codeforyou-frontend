/* eslint-disable react/prop-types */
import { useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { useDismiss } from "../motion/interactions";

const SECTIONS = [
  { key: "awards", label: "Awards" },
  { key: "difficulty", label: "Difficulty" },
  { key: "contests", label: "Contest rating" },
  { key: "topics", label: "Topics" },
  { key: "projects", label: "Projects" },
];

const DashboardCustomize = ({ prefs, onChange }) => {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  useDismiss(root, open, () => setOpen(false));

  return (
    <div className="dash-customize" ref={root}>
      <button
        type="button"
        className="btn btn-secondary dash-customize-trigger"
        aria-expanded={open}
        aria-controls="dash-customize-panel"
        onClick={() => setOpen((value) => !value)}
      >
        <SlidersHorizontal size={16} aria-hidden="true" />
        Customize
      </button>
      {open && (
        <div className="dash-customize-panel" id="dash-customize-panel" role="dialog" aria-label="Customize dashboard">
          <p className="dash-customize-title">Dashboard</p>

          <fieldset>
            <legend>Density</legend>
            <label>
              <input type="radio" name="dash-density" checked={prefs.density === "comfortable"} onChange={() => onChange({ density: "comfortable" })} />
              Comfortable
            </label>
            <label>
              <input type="radio" name="dash-density" checked={prefs.density === "compact"} onChange={() => onChange({ density: "compact" })} />
              Compact
            </label>
          </fieldset>

          <fieldset>
            <legend>Layout</legend>
            <label>
              <input type="radio" name="dash-layout" checked={prefs.layout === "ruled"} onChange={() => onChange({ layout: "ruled" })} />
              Ruled
            </label>
            <label>
              <input type="radio" name="dash-layout" checked={prefs.layout === "cards"} onChange={() => onChange({ layout: "cards" })} />
              Cards
            </label>
          </fieldset>

          <fieldset>
            <legend>Sections</legend>
            {SECTIONS.map((section) => (
              <label key={section.key}>
                <input
                  type="checkbox"
                  checked={prefs[section.key]}
                  onChange={() => onChange({ [section.key]: !prefs[section.key] })}
                />
                {section.label}
              </label>
            ))}
          </fieldset>
        </div>
      )}
    </div>
  );
};

export default DashboardCustomize;
