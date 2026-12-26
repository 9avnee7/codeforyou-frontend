import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import faqs from "./faq_api";
import Reveal from "../motion/Reveal";

const Faq = () => {
  const [openId, setOpenId] = useState(faqs[0]?.id ?? -1);

  return (
    <section className="section" id="faqs">
      <Reveal>
        <h2 className="faq-title">Questions before you start</h2>
      </Reveal>
      <div className="faq-list">
        {faqs.map((item, index) => {
          const open = openId === item.id;
          return (
            <Reveal key={item.id} delay={index * 0.04} className="faq-item">
              <button className="faq-question" onClick={() => setOpenId(open ? -1 : item.id)} aria-expanded={open}>
                <span>{item.question}</span>
                <ChevronDown size={20} aria-hidden="true" />
              </button>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    className="faq-panel"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <p className="faq-answer">{item.answer}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
};

export default Faq;
