import { useState, useContext } from "react";
import { GlobalContext } from "../index";
import "../components/Dashboard/Dashboard.css";
import { API_URL } from "../config";

const AddFeedback = () => {
  const { userInfo } = useContext(GlobalContext);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const profileURL = userInfo?.userData?.profilePic?.[0]?.profileURL;

  const handleMessageChange = (e) => {
    if (e.target.value.length <= 40) setMessage(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/api/feedback/post-feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: userInfo?.userData?.username,
          profilePic: profileURL || "",
          content: message,
        }),
      });

      if (!res.ok) throw new Error("Failed to submit feedback");
      setMessage("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="feedback-page">
      <div className="feedback-card">
        <p className="eyebrow">Feedback</p>
        <h2>Leave a short note</h2>
        <p className="lead">Up to 40 characters. Published notes appear on the home page after review.</p>
        <form className="contact-form" style={{ marginTop: 20 }} onSubmit={handleSubmit}>
          <div className="platform-chip-main">
            {profileURL ? <img src={profileURL} alt="" style={{ width: 36, height: 36, borderRadius: "50%" }} /> : null}
            <span>{userInfo?.userData?.username || "You"}</span>
          </div>
          <div className="field">
            <label htmlFor="feedback-message">Note</label>
            <textarea id="feedback-message" rows="4" value={message} onChange={handleMessageChange} />
          </div>
          {error && <p className="lead">{error}</p>}
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Submitting…" : "Submit note"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddFeedback;
