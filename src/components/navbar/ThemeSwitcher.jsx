import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Palette } from "lucide-react";
import { applyTheme, THEMES, useThemeName } from "../../lib/theme";
import { useDismiss } from "../motion/interactions";

const ThemeSwitcher = () => {
  const theme = useThemeName();
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  useDismiss(root, open, () => setOpen(false));

  const pick = (id) => {
    applyTheme(id);
    setOpen(false);
  };

  return (
    <div className="theme-switcher" ref={root}>
      <button
        type="button"
        className="theme-trigger"
        aria-label="Choose a theme"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <Palette size={16} aria-hidden="true" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="nav-popover theme-popover"
            role="listbox"
            aria-label="Themes"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
          >
            <p className="nav-popover-title">Theme</p>
            {THEMES.map((item) => (
              <button
                key={item.id}
                type="button"
                role="option"
                className="theme-option"
                aria-selected={theme === item.id}
                onClick={() => pick(item.id)}
              >
                <span className={`theme-swatch theme-swatch-${item.id}`} aria-hidden="true" />
                <span>
                  <strong>{item.name}</strong>
                  <small>{item.hint}</small>
                </span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ThemeSwitcher;
