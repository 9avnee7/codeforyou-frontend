import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { GlobalContext } from "../../index";
import Reveal from "../motion/Reveal";

export default function CtaBand() {
  const { loggedIn, setRedirectionPath } = useContext(GlobalContext);
  const navigate = useNavigate();

  return (
    <section className="cta-band">
      <Reveal className="cta-band-inner">
        <div>
          <h2>Put the week on one board.</h2>
          <p className="lead">Open a free account, connect your platforms and GitHub, and share the result with one link.</p>
        </div>
        <div className="hero-actions">
          <button
            className="btn btn-primary"
            onClick={() => {
              setRedirectionPath("dashboard");
              navigate(loggedIn ? "/dashboard" : "/register");
            }}
          >
            {loggedIn ? "Open dashboard" : "Create account"}
          </button>
          {/* Premium is switched off for now.
          <Link className="btn btn-secondary" to="/premium" onClick={() => setRedirectionPath("premium")}>
            See Premium
          </Link> */}
        </div>
      </Reveal>
    </section>
  );
}
