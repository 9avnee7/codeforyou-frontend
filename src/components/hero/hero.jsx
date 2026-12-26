import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { GlobalContext } from "../../index";
import HeroBoard from "../graphics/HeroBoard";

const lines = ["Stop hopping", "tabs. Read", "the whole", "week here."];
const ease = [0.22, 1, 0.36, 1];

const Hero = () => {
  const { loggedIn, userInfo, setRedirectionPath } = useContext(GlobalContext);
  const navigate = useNavigate();
  const firstName = userInfo?.userData?.name?.split(" ")[0];

  const handleGetStarted = () => {
    setRedirectionPath("dashboard");
    navigate(loggedIn ? "/dashboard" : "/login");
  };

  return (
    <section className="hero">
      <div>
        <h1 aria-label={lines.join(" ")}>
          {lines.map((line, index) => (
            <span className="hero-line" key={line} aria-hidden="true">
              <motion.span initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 0.7, delay: index * 0.09, ease }}>
                {line}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3, ease }}>
          <p className="hero-copy">
            {loggedIn && firstName ? `Welcome back, ${firstName}. ` : ""}
            CodeForYou pulls LeetCode, GeeksforGeeks, Codeforces, Coding Ninjas, CodeChef, AtCoder and HackerRank onto one board, next to your GitHub projects. Share it all with one link.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={handleGetStarted}>
              {loggedIn ? "Open dashboard" : "Start tracking"}
            </button>
            <Link className="btn btn-secondary" to="/#share">See a sample card</Link>
            {/* Premium is switched off for now.
            <Link className="btn btn-secondary" to="/premium" onClick={() => setRedirectionPath("premium")}>
              See Premium
            </Link> */}
          </div>
        </motion.div>
      </div>
      <motion.div className="hero-visual" initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15, ease }}>
        <HeroBoard />
      </motion.div>
    </section>
  );
};

export default Hero;
