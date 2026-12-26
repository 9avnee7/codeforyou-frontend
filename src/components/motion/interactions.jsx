/* eslint-disable react/prop-types */
/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef } from "react";
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

const spring = { stiffness: 220, damping: 22, mass: 0.6 };

/** Card that leans toward the pointer. Touch and reduced-motion users get a flat card. */
export function TiltCard({ children, className = "", max = 8 }) {
  const reduceMotion = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring);
  const glareX = useTransform(px, (value) => `${value * 100}%`);
  const glareY = useTransform(py, (value) => `${value * 100}%`);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, color-mix(in srgb, var(--accent) 18%, transparent), transparent 55%)`;

  if (reduceMotion) return <div className={className}>{children}</div>;

  const handleMove = (event) => {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - box.left) / box.width);
    py.set((event.clientY - box.top) / box.height);
  };

  const reset = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.div
      className={`tilt ${className}`}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={handleMove}
      onPointerLeave={reset}
    >
      {children}
      <motion.span className="tilt-glare" style={{ background: glare }} aria-hidden="true" />
    </motion.div>
  );
}

/** Number that rolls from its previous value to the new one. */
export function CountUp({ value = 0 }) {
  const target = Number(value) || 0;
  const node = useRef(null);
  const previous = useRef(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const element = node.current;
    if (!element) return undefined;
    if (reduceMotion) {
      element.textContent = target.toLocaleString();
      previous.current = target;
      return undefined;
    }
    const controls = animate(previous.current, target, {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        previous.current = latest;
        element.textContent = Math.round(latest).toLocaleString();
      },
    });
    return () => controls.stop();
  }, [target, reduceMotion]);

  return <span ref={node}>0</span>;
}

const GLOW_TARGETS = ".step-card, .platform-tile, .testimonial-card, .stat-card, .plan-card, .faq-item";

/** Feeds the pointer position to cards so CSS can light the edge under the cursor. */
export function usePointerGlow() {
  useEffect(() => {
    const handleMove = (event) => {
      if (event.pointerType !== "mouse") return;
      const card = event.target.closest?.(GLOW_TARGETS);
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - box.left}px`);
      card.style.setProperty("--my", `${event.clientY - box.top}px`);
    };
    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, []);
}

/** Closes a popover on outside press or Escape. */
export function useDismiss(ref, open, onClose) {
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    if (!open) return undefined;
    const handlePointer = (event) => {
      if (!ref.current?.contains(event.target)) close.current();
    };
    const handleKey = (event) => {
      if (event.key === "Escape") close.current();
    };
    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, ref]);
}

const SWIPE_SELECTOR = ".swipe-x, .heatmap-scroll, .admin-table-wrap, .admin-tabs, .admin-filters, .minimizedSideBar, .fun-code, .fun-motif";

const canSwipe = (element) => element && element.scrollWidth > element.clientWidth + 2;

const markSwipeTargets = () => {
  document.querySelectorAll(SWIPE_SELECTOR).forEach((element) => {
    if (!canSwipe(element)) return;
    if (!element.hasAttribute("tabindex")) element.tabIndex = 0;
    if (!element.getAttribute("aria-label") && !element.getAttribute("aria-labelledby")) {
      element.setAttribute("aria-label", "Swipe sideways for more");
    }
  });
};

/** Touch uses native overflow. Mouse can drag a row, and arrow keys move a focused row. */
export function useSwipeScroll() {
  useEffect(() => {
    let drag = null;

    const onPointerDown = (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      if (event.target.closest?.("input, textarea, select")) return;
      const scroller = event.target.closest?.(SWIPE_SELECTOR);
      if (!canSwipe(scroller)) return;
      drag = {
        scroller,
        pointerId: event.pointerId,
        startX: event.clientX,
        startLeft: scroller.scrollLeft,
        moved: false,
      };
    };

    const onPointerMove = (event) => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const distance = event.clientX - drag.startX;
      if (!drag.moved && Math.abs(distance) < 6) return;
      drag.moved = true;
      drag.scroller.scrollLeft = drag.startLeft - distance;
      event.preventDefault();
    };

    const stopDrag = () => {
      if (drag?.moved) {
        const blockClick = (click) => {
          click.preventDefault();
          click.stopPropagation();
          document.removeEventListener("click", blockClick, true);
        };
        document.addEventListener("click", blockClick, true);
        window.setTimeout(() => document.removeEventListener("click", blockClick, true), 0);
      }
      drag = null;
    };

    const onKey = (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const scroller = event.target.closest?.(SWIPE_SELECTOR);
      if (!scroller || scroller !== event.target || !canSwipe(scroller)) return;
      scroller.scrollBy({ left: event.key === "ArrowRight" ? 96 : -96, behavior: "smooth" });
      event.preventDefault();
    };

    markSwipeTargets();
    const observer = new MutationObserver(markSwipeTargets);
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", markSwipeTargets);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("pointermove", onPointerMove, { passive: false });
    document.addEventListener("pointerup", stopDrag);
    document.addEventListener("pointercancel", stopDrag);
    document.addEventListener("keydown", onKey);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", markSwipeTargets);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", stopDrag);
      document.removeEventListener("pointercancel", stopDrag);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
}

/** Page scroll from 0 to 1. Re-measures when lazy content changes the page height. */
export function useScrollProgress() {
  const progress = useMotionValue(0);
  useEffect(() => {
    const measure = () => {
      const { scrollHeight, clientHeight } = document.documentElement;
      const distance = scrollHeight - clientHeight;
      progress.set(distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [progress]);
  return progress;
}
