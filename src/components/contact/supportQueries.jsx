/* eslint-disable react/prop-types */
import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { GlobalContext } from "../..";
import { API_URL } from "../../config";

const formatWhen = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleString();
};

const SupportQueries = ({ refreshKey = 0 }) => {
  const { loggedIn, loading, accessToken } = useContext(GlobalContext);
  const [queries, setQueries] = useState([]);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (loading) return undefined;
    if (!loggedIn) {
      setQueries([]);
      setReady(true);
      return undefined;
    }

    let active = true;
    const headers = { "Content-Type": "application/json" };
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

    fetch(`${API_URL}/api/support/mine`, { credentials: "include", headers })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.message || "Could not load your queries.");
        if (active) {
          setQueries(data.queries || []);
          setError("");
        }
      })
      .catch((failure) => {
        if (active) setError(failure.message);
      })
      .finally(() => {
        if (active) setReady(true);
      });

    return () => {
      active = false;
    };
  }, [loggedIn, loading, accessToken, refreshKey]);

  return (
    <section className="support-queries" aria-labelledby="support-queries-heading">
      <div className="support-queries-head">
        <div>
          <p className="eyebrow">Your queries</p>
          <h2 id="support-queries-heading">Follow a support thread.</h2>
          <p className="lead">Signed-in accounts can read every query they sent, with replies and the current status.</p>
        </div>
        <div className="support-actions">
          {loggedIn ? (
            <Link className="btn btn-secondary" to="/addFeedback">Add feedback</Link>
          ) : (
            <Link className="btn btn-secondary" to="/login">Sign in to add feedback</Link>
          )}
        </div>
      </div>

      {!loggedIn && !loading ? (
        <p className="lead">Sign in to see your support queries. Homepage notes still go through Add feedback after you sign in.</p>
      ) : null}

      {loggedIn && ready && error ? <p className="form-status" role="status">{error}</p> : null}

      {loggedIn && ready && !error && queries.length === 0 ? (
        <div className="admin-empty">No support queries on this account yet.</div>
      ) : null}

      {loggedIn && queries.length > 0 ? (
        <div className="admin-feedback-list">
          {queries.map((item) => (
            <article key={item.id} className="admin-feedback-row support-thread">
              <div>
                <div className="admin-feedback-top">
                  <strong>{item.message.slice(0, 72)}{item.message.length > 72 ? "…" : ""}</strong>
                  <span className={`admin-status is-${item.status}`}>{item.status}</span>
                </div>
                <p>{formatWhen(item.createdAt)}</p>
                <p className="admin-query-message">{item.message}</p>
                {(item.replies || []).length === 0 ? (
                  <p>No reply yet.</p>
                ) : (
                  <ol className="support-replies">
                    {item.replies.map((reply) => (
                      <li key={reply.id}>
                        <strong>Owner reply</strong>
                        <span>{formatWhen(reply.createdAt)}</span>
                        <p>{reply.message}</p>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
};

export default SupportQueries;
