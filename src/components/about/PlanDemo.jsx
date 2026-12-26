// Premium is switched off for now. about.jsx has the commented-out entry that shows this demo.
import { useState } from "react";
import { motion } from "framer-motion";
import { Lock, Plus } from "lucide-react";
import { platformDetails } from "../platformApi/api";

export default function PlanDemo() {
  const [premium, setPremium] = useState(false);
  return (
    <div className="demo-plan">
      <div className="demo-switch" role="group" aria-label="Plan">
        {["Free", "Premium"].map((label, index) => (
          <button key={label} type="button" aria-pressed={premium === Boolean(index)} onClick={() => setPremium(Boolean(index))}>
            {premium === Boolean(index) && <motion.span layoutId="plan-pill" transition={{ type: "spring", stiffness: 480, damping: 34 }} />}
            <b>{label}</b>
          </button>
        ))}
      </div>
      <ul>
        {platformDetails.map((platform, index) => {
          const open = premium || index < 2;
          return (
            <motion.li key={platform.platformName} className={open ? "is-open" : ""} animate={{ x: open ? 0 : 12 }} transition={{ type: "spring", stiffness: 360, damping: 24, delay: premium ? (index - 2) * 0.07 : 0 }}>
              <img className="logo-tile" src={platform.logo} alt="" />
              {platform.platformName}
              {open ? <Plus size={18} aria-label="Available" /> : <Lock size={18} aria-label="Premium only" />}
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
