import { useContext } from "react";
import { Link } from "react-router-dom";
import { GlobalContext } from "../..";

const Footer = () => {
  const { loggedIn } = useContext(GlobalContext);

  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <h2>CodeForYou</h2>
          <p>A single contest desk for the coding platforms you already practice on.</p>
        </div>
        <div>
          <h3>Pages</h3>
          <div className="footer-links">
            <Link to="/">Home</Link>
            <Link to="/#how-it-works">How it works</Link>
            <Link to="/#github">GitHub projects</Link>
            <Link to="/#share">Share a profile</Link>
            <Link to="/#faqs">FAQs</Link>
            <Link to="/#contact">Contact</Link>
            <Link to="/support">Support</Link>
            <Link to="/admin/login">Admin</Link>
          </div>
        </div>
        <div>
          <h3>Project</h3>
          <div className="footer-links">
            <a href={import.meta.env.VITE_DEVELOPER_GITHUB} target="_blank" rel="noopener noreferrer">Source code</a>
            {loggedIn ? (
              <>
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/fun">Fun Zone</Link>
                <Link to="/share">Share profile</Link>
                <Link to="/addFeedback">Share feedback</Link>
                <Link to="/support">Your queries</Link>
              </>
            ) : (
              <>
                <Link to="/login">Log in</Link>
                <Link to="/register">Create account</Link>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="copyright">© {new Date().getFullYear()} CodeForYou</div>
    </footer>
  );
};

export default Footer;
