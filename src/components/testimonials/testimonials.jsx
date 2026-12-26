import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { GlobalContext } from "../../index";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../../config";
import Reveal from "../motion/Reveal";
import "./testimonials.css";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const rankNotes = (items) =>
  [...items].sort((a, b) => (b.content?.length || 0) - (a.content?.length || 0));

const Testimonials = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const { loggedIn } = useContext(GlobalContext);
  const navigate = useNavigate();
  const trackRef = useRef(null);
  const dragRef = useRef(null);
  const activeIndexRef = useRef(0);

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const response = await fetch(`${API_URL}/api/feedback/get-validFeedback`);
        const data = await response.json();
        setFeedbacks(rankNotes(Array.isArray(data.data) ? data.data : []));
      } catch (error) {
        console.error("Error fetching feedback:", error);
        setFeedbacks([]);
      } finally {
        setLoaded(true);
      }
    };

    fetchFeedbacks();
  }, []);

  const handleYouCanBeNext = () => {
    if (loggedIn) {
      navigate("/addFeedback");
    } else {
      navigate("/login");
    }
  };

  const nearestIndex = (track) => {
    const cards = [...track.querySelectorAll(".testimonial-card")];
    if (!cards.length) return 0;
    const center = track.getBoundingClientRect().left + track.clientWidth / 2;
    let nearest = 0;
    let best = Infinity;
    cards.forEach((card, index) => {
      const box = card.getBoundingClientRect();
      const dist = Math.abs(box.left + box.width / 2 - center);
      if (dist < best) {
        best = dist;
        nearest = index;
      }
    });
    return nearest;
  };

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    setCanPrev(track.scrollLeft > 2);
    setCanNext(max > 2 && track.scrollLeft < max - 2);
    const nearest = nearestIndex(track);
    activeIndexRef.current = nearest;
    setActiveIndex(nearest);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    measure();
    track.addEventListener("scroll", measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => {
      track.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, [feedbacks, loaded, measure]);

  const scrollToIndex = (index) => {
    const track = trackRef.current;
    if (!track) return;
    const cards = [...track.querySelectorAll(".testimonial-card")];
    if (!cards.length) return;
    const clamped = Math.max(0, Math.min(index, cards.length - 1));
    const card = cards[clamped];
    const trackBox = track.getBoundingClientRect();
    const cardBox = card.getBoundingClientRect();
    const left =
      track.scrollLeft + (cardBox.left + cardBox.width / 2) - (trackBox.left + track.clientWidth / 2);
    track.scrollTo({ left, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  const goPrev = () => scrollToIndex(activeIndexRef.current - 1);
  const goNext = () => scrollToIndex(activeIndexRef.current + 1);

  const onKeyDown = (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    } else if (event.key === "Home") {
      event.preventDefault();
      scrollToIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      scrollToIndex(feedbacks.length - 1);
    }
  };

  const onPointerMove = (event) => {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag || !track || event.pointerId !== drag.pointerId) return;
    const distance = event.clientX - drag.startX;
    if (!drag.moved && Math.abs(distance) < 6) return;
    drag.moved = true;
    const now = performance.now();
    const dt = Math.max(now - drag.lastT, 8);
    drag.vx = (event.clientX - drag.lastX) / dt;
    drag.lastX = event.clientX;
    drag.lastT = now;
    track.classList.add("is-dragging");
    track.scrollLeft = drag.startLeft - distance;
  };

  const endDrag = (event) => {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag || !track || (event && event.pointerId !== drag.pointerId)) return;
    track.classList.remove("is-dragging");
    if (track.hasPointerCapture?.(drag.pointerId)) {
      track.releasePointerCapture(drag.pointerId);
    }
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", endDrag);
    window.removeEventListener("pointercancel", endDrag);
    if (drag.moved) {
      if (!prefersReducedMotion()) {
        const idle = performance.now() - drag.lastT > 90;
        const vx = idle ? 0 : Math.max(-2.2, Math.min(2.2, drag.vx));
        const card = track.querySelector(".testimonial-card");
        const limit = (card?.getBoundingClientRect().width || 320) * 0.85;
        const extra = Math.max(-limit, Math.min(limit, -vx * 140));
        track.scrollLeft += extra;
      }
      scrollToIndex(nearestIndex(track));
    }
    dragRef.current = null;
  };

  const onPointerDown = (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const track = trackRef.current;
    if (!track || track.scrollWidth <= track.clientWidth + 2) return;
    event.preventDefault();
    const now = performance.now();
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startLeft: track.scrollLeft,
      lastX: event.clientX,
      lastT: now,
      vx: 0,
      moved: false,
    };
    track.setPointerCapture(event.pointerId);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
  };

  const progress = feedbacks.length ? ((activeIndex + 1) / feedbacks.length) * 100 : 0;

  return (
    <section className="section testimonial-section">
      <Reveal className="section-head">
        <div>
          <h2>What people use it for</h2>
        </div>
        <button className="btn btn-secondary" onClick={handleYouCanBeNext}>Share feedback</button>
      </Reveal>

      {!loaded ? (
        <div className="empty-state">Loading notes from other developers…</div>
      ) : feedbacks.length === 0 ? (
        <div className="empty-state">No published notes yet. Be the first to say how you use the dashboard.</div>
      ) : (
        <div
          className="testimonial-swiper"
          role="region"
          aria-roledescription="carousel"
          aria-label="Published notes from people who use CodeForYou"
          onKeyDown={onKeyDown}
        >
          <div
            className="testimonial-track"
            ref={trackRef}
            tabIndex={0}
            aria-label="Swipe or drag for more notes. Use the left and right arrow keys to move."
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onDragStart={(event) => event.preventDefault()}
          >
            {feedbacks.map((feedback, index) => (
              <article
                className={`testimonial-card${index === activeIndex ? " is-featured" : ""}`}
                key={feedback._id}
                draggable={false}
                aria-roledescription="slide"
                aria-label={`Note ${index + 1} of ${feedbacks.length}`}
                aria-current={index === activeIndex ? "true" : undefined}
              >
                <Reveal delay={Math.min(index, 3) * 0.05}>
                  <blockquote>
                    <span className="testimonial-mark" aria-hidden="true">“</span>
                    <p>{feedback.content}</p>
                  </blockquote>
                  <footer>
                    <span className="testimonial-rule" aria-hidden="true" />
                    <cite>{feedback.username}</cite>
                  </footer>
                </Reveal>
              </article>
            ))}
          </div>

          <div className="testimonial-rail">
            <button
              type="button"
              className="testimonial-step"
              disabled={!canPrev}
              onClick={goPrev}
            >
              <ArrowLeft size={18} aria-hidden="true" />
              Previous
            </button>
            <div className="testimonial-meter" aria-hidden="true">
              <span style={{ width: `${progress}%` }} />
            </div>
            <p className="testimonial-sr" aria-live="polite">
              Note {activeIndex + 1} of {feedbacks.length}
            </p>
            <button
              type="button"
              className="testimonial-step"
              disabled={!canNext}
              onClick={goNext}
            >
              Next
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default Testimonials;
