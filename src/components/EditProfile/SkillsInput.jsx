/* eslint-disable react/prop-types */
import { useState } from "react";
import { X } from "lucide-react";

export const MAX_SKILLS = 10;

export default function SkillsInput({ id, value, onChange }) {
  const [text, setText] = useState("");
  const full = value.length >= MAX_SKILLS;

  const add = (raw) => {
    const next = [...value];
    raw.split(",").map((item) => item.trim().slice(0, 24)).filter(Boolean).forEach((skill) => {
      if (next.length < MAX_SKILLS && !next.some((item) => item.toLowerCase() === skill.toLowerCase())) next.push(skill);
    });
    if (next.length !== value.length) onChange(next);
    setText("");
  };

  const handleKey = (event) => {
    if (event.key === "Enter" && text.trim()) {
      event.preventDefault();
      add(text);
    } else if (event.key === "Backspace" && !text && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className="skills-input">
      {value.map((skill) => (
        <span key={skill}>
          {skill}
          <button type="button" aria-label={`Remove ${skill}`} onClick={() => onChange(value.filter((item) => item !== skill))}><X size={14} aria-hidden="true" /></button>
        </span>
      ))}
      <input
        id={id}
        value={text}
        disabled={full}
        placeholder={full ? `${MAX_SKILLS} added` : value.length ? "Add another" : "React, C++, Graphs"}
        onChange={(event) => (event.target.value.includes(",") ? add(event.target.value) : setText(event.target.value))}
        onKeyDown={handleKey}
        onBlur={() => text.trim() && add(text)}
      />
    </div>
  );
}
