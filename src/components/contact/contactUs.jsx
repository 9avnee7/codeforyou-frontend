/* eslint-disable react/prop-types */
import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../motion/Reveal";
import { API_URL } from "../../config";
import { GlobalContext } from "../..";

const ContactUs = ({ onSent }) => {
  const { loggedIn, accessToken, userInfo } = useContext(GlobalContext);
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const sendEmail = async (e) => {
    e.preventDefault();
    setSending(true);
    setStatus("");
    try {
      const headers = { "Content-Type": "application/json" };
      if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
      const response = await fetch(`${API_URL}/api/support/queries`, {
        method: "POST",
        credentials: "include",
        headers,
        body: JSON.stringify(formData),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok && response.status !== 202) {
        throw new Error(data.message || "Could not send the message. Try again.");
      }
      setStatus(data.message || (data.emailed ? "Message sent." : "Your message was saved."));
      if (data.stored) {
        setFormData({ name: "", email: "", message: "" });
        onSent?.();
      }
    } catch (error) {
      setStatus(error.message || "Could not send the message. Try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="section" id="contact">
      <div className="contact-wrap">
        <Reveal>
          <h2>Tell us what is missing.</h2>
          <p className="lead">Questions about platforms, projects, or a bug on the dashboard can go here.</p>
          <div className="support-actions">
            {loggedIn ? (
              <>
                <Link className="btn btn-secondary" to="/addFeedback">Add feedback</Link>
                <Link className="btn btn-secondary" to="/support">Your queries</Link>
              </>
            ) : (
              <>
                <Link className="btn btn-secondary" to="/login">Sign in to add feedback</Link>
                <Link className="btn btn-secondary" to="/login">Sign in to see queries</Link>
              </>
            )}
          </div>
          {loggedIn && userInfo?.userData?.username ? (
            <p className="lead">Signed in as @{userInfo.userData.username}. New queries start open.</p>
          ) : null}
        </Reveal>
        <Reveal delay={0.08}>
          <form className="contact-form" onSubmit={sendEmail}>
            <div className="field">
              <label htmlFor="contact-name">Name</label>
              <input id="contact-name" name="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="field">
              <label htmlFor="contact-email">Email</label>
              <input id="contact-email" type="email" name="email" value={formData.email} onChange={handleChange} required />
            </div>
            <div className="field">
              <label htmlFor="contact-message">Message</label>
              <textarea id="contact-message" name="message" value={formData.message} onChange={handleChange} rows="5" required />
            </div>
            <button className="btn btn-primary" type="submit" disabled={sending}>{sending ? "Sending…" : "Send message"}</button>
            {status && <p className="form-status" role="status">{status}</p>}
          </form>
        </Reveal>
      </div>
    </section>
  );
};

export default ContactUs;
