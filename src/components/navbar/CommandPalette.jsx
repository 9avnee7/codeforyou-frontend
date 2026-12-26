/* eslint-disable react/prop-types */
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CornerDownLeft, Search } from "lucide-react";

function PaletteDialog({ commands, onClose }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const list = useRef(null);

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return commands.filter((command) => {
      const text = `${command.label} ${command.hint || ""}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
  }, [commands, query]);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active, results]);

  const run = (command) => {
    if (!command) return;
    onClose();
    command.run();
  };

  const handleKey = (event) => {
    if (event.key === "Escape") onClose();
    else if (event.key === "Enter") run(results[active]);
    else if (event.key === "ArrowDown" && results.length) setActive((index) => (index + 1) % results.length);
    else if (event.key === "ArrowUp" && results.length) setActive((index) => (index - 1 + results.length) % results.length);
    else if (event.key !== "Tab") return;
    event.preventDefault();
  };

  return (
    <motion.div
      className="palette-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.14 }}
      onPointerDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <motion.div
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-label="Jump to"
        initial={{ opacity: 0, y: -16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}
      >
        <div className="palette-input">
          <Search size={18} aria-hidden="true" />
          <input
            autoFocus
            value={query}
            placeholder="Jump to a page or profile"
            aria-label="Search pages and profiles"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-results"
            aria-activedescendant={results[active] ? `palette-${results[active].id}` : undefined}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={handleKey}
          />
          <button type="button" className="palette-close" tabIndex={-1} onClick={onClose}>Esc</button>
        </div>
        <ul id="palette-results" role="listbox" aria-label="Results" ref={list}>
          {results.map((command, index) => {
            const Icon = command.icon;
            return (
              <li
                key={command.id}
                id={`palette-${command.id}`}
                role="option"
                aria-selected={index === active}
                onPointerMove={() => setActive(index)}
                onClick={() => run(command)}
              >
                {command.logo ? <img className="logo-tile" src={command.logo} alt="" /> : <Icon size={18} aria-hidden="true" />}
                <span>{command.label}</span>
                {command.hint && <small>{command.hint}</small>}
                <CornerDownLeft className="palette-enter" size={14} aria-hidden="true" />
              </li>
            );
          })}
        </ul>
        {!results.length && <p className="palette-empty">Nothing matches “{query}”.</p>}
      </motion.div>
    </motion.div>
  );
}

export default function CommandPalette({ open, commands, onClose }) {
  return createPortal(
    <AnimatePresence>{open && <PaletteDialog commands={commands} onClose={onClose} />}</AnimatePresence>,
    document.body
  );
}
