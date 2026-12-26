import { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import { API_URL } from "../../config";
import { GlobalContext } from "../..";
import PostingRandomString from "../../postingRandomString/postingRandomString";
import "./admin.css";

const TABS = [
  ["overview", "Overview"],
  ["users", "Users"],
  ["feedback", "Feedback"],
  ["activity", "Activity"],
  ["support", "Support"],
  ["platforms", "Platforms"],
];

const formatWhen = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleString();
};

const whoLabel = (who) => {
  if (who?.kind === "user") {
    const handle = who.username ? `@${who.username}` : "";
    return [who.name, handle].filter(Boolean).join(" · ") || "Signed-in visitor";
  }
  return who?.sessionId ? `Anonymous · ${who.sessionId.slice(0, 8)}` : "Anonymous";
};

const mailLabel = (status) => {
  if (status === "sent") return "Emailed";
  if (status === "failed") return "Email failed";
  return "Email not configured";
};

const adminFetch = (path, options = {}) =>
  fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

const AdminPanel = () => {
  const { setNotice } = useContext(GlobalContext);
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [activity, setActivity] = useState(null);
  const [support, setSupport] = useState(null);
  const [sectionLoading, setSectionLoading] = useState("");
  const [replyDrafts, setReplyDrafts] = useState({});
  const [statusDrafts, setStatusDrafts] = useState({});
  const [newUsername, setNewUsername] = useState("");
  const [newNote, setNewNote] = useState("");
  const [newPublished, setNewPublished] = useState(true);
  const [editingId, setEditingId] = useState("");
  const [editUsername, setEditUsername] = useState("");
  const [editNote, setEditNote] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState("");
  const [addOpen, setAddOpen] = useState(false);

  const fail = (title, message) => setNotice({ status: "error", title, message });

  const loadOverview = async () => {
    const response = await adminFetch("/api/admin/overview");
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Overview failed");
    setOverview(data);
  };

  const loadUsers = async (search = query) => {
    const response = await adminFetch(`/api/admin/users?q=${encodeURIComponent(search)}`);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Users failed");
    setUsers(data.users || []);
    setSelected((current) => (data.users || []).find((user) => user.id === current?.id) || data.users?.[0] || null);
  };

  const loadFeedback = async () => {
    const response = await adminFetch("/api/feedback/get-allfeedback");
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Feedback failed");
    setFeedbacks(data.data || []);
  };

  const loadActivity = async () => {
    const response = await adminFetch("/api/admin/activity");
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Activity failed");
    setActivity(data);
  };

  const loadSupport = async () => {
    const response = await adminFetch("/api/admin/support");
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Support failed");
    setSupport(data);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([loadOverview(), loadUsers(""), loadFeedback(), loadActivity(), loadSupport()])
      .catch((error) => active && fail("Could not load the admin portal", error.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const closeAdd = () => {
    setAddOpen(false);
    setNewUsername("");
    setNewNote("");
    setNewPublished(true);
  };

  useEffect(() => {
    if (!addOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape" && busy !== "create-feedback") closeAdd();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [addOpen, busy]);

  const visibleFeedbacks = useMemo(() => {
    if (filter === "published") return feedbacks.filter((item) => item.isValid);
    if (filter === "hidden") return feedbacks.filter((item) => !item.isValid);
    return feedbacks;
  }, [feedbacks, filter]);

  const createFeedback = async (event) => {
    event.preventDefault();
    const username = newUsername.trim();
    const content = newNote.trim();
    if (!username || content.length < 5) {
      fail("Could not add the review", "Add a username and a note of at least 5 characters.");
      return;
    }
    setBusy("create-feedback");
    try {
      const response = await adminFetch("/api/admin/feedback", {
        method: "POST",
        body: JSON.stringify({ username, content, isValid: newPublished }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Feedback create failed");
      const created = data.data;
      setFeedbacks((current) => [created, ...current]);
      setOverview((current) => current && {
        ...current,
        feedback: (current.feedback || 0) + 1,
        hiddenFeedback: current.hiddenFeedback + (created.isValid ? 0 : 1),
      });
      setNewUsername("");
      setNewNote("");
      setNewPublished(true);
      setFilter("all");
      setAddOpen(false);
    } catch (error) {
      fail("Could not add the review", error.message);
    } finally {
      setBusy("");
    }
  };

  const updateFeedback = async (id, isValid) => {
    setBusy(id);
    try {
      const response = await adminFetch(`/api/feedback/update-feedbackstatus/${id}`, {
        method: "PUT",
        body: JSON.stringify({ isValid }),
      });
      if (!response.ok) throw new Error("Feedback update failed");
      setFeedbacks((current) => current.map((item) => (item._id === id ? { ...item, isValid } : item)));
      setOverview((current) => current && { ...current, hiddenFeedback: current.hiddenFeedback + (isValid ? -1 : 1) });
    } catch (error) {
      fail("Could not update feedback", error.message);
    } finally {
      setBusy("");
    }
  };

  const startEdit = (feedback) => {
    setConfirmDeleteId("");
    setEditingId(feedback._id);
    setEditUsername(feedback.username || "");
    setEditNote(feedback.content || "");
  };

  const cancelEdit = () => {
    setEditingId("");
    setEditUsername("");
    setEditNote("");
  };

  const saveEdit = async (event, id) => {
    event.preventDefault();
    const username = editUsername.trim();
    const content = editNote.trim();
    if (!username || content.length < 5) {
      fail("Could not save the review", "Add a username and a note of at least 5 characters.");
      return;
    }
    setBusy(`edit-${id}`);
    try {
      const response = await adminFetch(`/api/admin/feedback/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ username, content }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Feedback edit failed");
      const updated = data.data;
      setFeedbacks((current) => current.map((item) => (item._id === id ? { ...item, ...updated } : item)));
      cancelEdit();
    } catch (error) {
      fail("Could not save the review", error.message);
    } finally {
      setBusy("");
    }
  };

  const deleteFeedback = async (feedback) => {
    setBusy(`delete-${feedback._id}`);
    try {
      const response = await adminFetch(`/api/admin/feedback/${feedback._id}`, { method: "DELETE" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Feedback delete failed");
      setFeedbacks((current) => current.filter((item) => item._id !== feedback._id));
      setOverview((current) => current && {
        ...current,
        feedback: Math.max(0, (current.feedback || 0) - 1),
        hiddenFeedback: current.hiddenFeedback - (feedback.isValid ? 0 : 1),
      });
      if (editingId === feedback._id) cancelEdit();
      setConfirmDeleteId("");
    } catch (error) {
      fail("Could not delete the review", error.message);
    } finally {
      setBusy("");
    }
  };

  const setPublic = async (user, publicProfile) => {
    setBusy(user.id);
    try {
      const response = await adminFetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        body: JSON.stringify({ publicProfile }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Update failed");
      setUsers((current) => current.map((item) => (item.id === user.id ? data.user : item)));
      setSelected(data.user);
    } catch (error) {
      fail("Could not update the profile", error.message);
    } finally {
      setBusy("");
    }
  };

  const removePlatform = async (user, platformName) => {
    setBusy(`${user.id}:${platformName}`);
    try {
      const response = await adminFetch(`/api/admin/users/${user.id}/platforms/remove`, {
        method: "POST",
        body: JSON.stringify({ platformName }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Remove failed");
      setUsers((current) => current.map((item) => (item.id === user.id ? data.user : item)));
      setSelected(data.user);
    } catch (error) {
      fail("Could not remove the platform", error.message);
    } finally {
      setBusy("");
    }
  };

  const updateQuery = async (item, { reply, status }) => {
    setBusy(item.id);
    try {
      const response = await adminFetch(`/api/admin/support/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ reply, status }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Support update failed");
      setSupport((current) => current && {
        ...current,
        queries: current.queries.map((query) => (query.id === item.id ? data.query : query)),
      });
      setReplyDrafts((current) => ({ ...current, [item.id]: "" }));
      setStatusDrafts((current) => ({ ...current, [item.id]: data.query.status }));
    } catch (error) {
      fail("Could not update the query", error.message);
    } finally {
      setBusy("");
    }
  };

  const logout = async () => {
    await adminFetch("/api/admin/logout", { method: "POST" });
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="admin-page">
      <div className="admin-top">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Run CodeForYou from one desk.</h1>
          <p className="lead">Review people, public profiles, site activity, support queries, homepage feedback, and platform lookups.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={logout}>Sign out</button>
      </div>

      <div className="admin-tabs swipe-x" role="tablist" aria-label="Admin sections">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? "is-active" : ""}
            onClick={() => {
              setTab(id);
              if (id === "activity") {
                setSectionLoading("activity");
                loadActivity().catch((error) => fail("Could not load activity", error.message)).finally(() => setSectionLoading(""));
              }
              if (id === "support") {
                setSectionLoading("support");
                loadSupport().catch((error) => fail("Could not load support queries", error.message)).finally(() => setSectionLoading(""));
              }
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="admin-empty"><LoaderCircle size={20} className="notice-spin" /> Loading the portal…</div>
      ) : null}

      {!loading && tab === "overview" && overview && (
        <section className="admin-card">
          <div className="admin-stats">
            {[
              ["Users", overview.users],
              ["Public profiles", overview.publicProfiles],
              ["Connected platforms", overview.connectedPlatforms],
              ["Verified platforms", overview.verifiedPlatforms],
              ["Reviews waiting", overview.hiddenFeedback],
            ].map(([label, value]) => (
              <div key={label}>
                <small>{label}</small>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          <h2>Newest accounts</h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Name</th><th>Username</th><th>Platforms</th><th>Public</th></tr></thead>
              <tbody>
                {overview.recentUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>@{user.username}</td>
                    <td>{user.platforms}</td>
                    <td>{user.publicProfile ? "Yes" : "No"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {!loading && tab === "users" && (
        <section className="admin-card admin-users">
          <div className="admin-card-head">
            <div>
              <p className="eyebrow">People</p>
              <h2>Accounts</h2>
            </div>
            <form className="admin-search" onSubmit={(event) => { event.preventDefault(); loadUsers(query).catch((error) => fail("Search failed", error.message)); }}>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, username, or email" aria-label="Search users" />
              <button className="btn btn-primary" type="submit">Search</button>
            </form>
          </div>
          <div className="admin-user-layout">
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>User</th><th>Platforms</th><th>Public</th></tr></thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className={selected?.id === user.id ? "is-selected" : ""}>
                      <td>
                        <button type="button" className="admin-user-pick" onClick={() => setSelected(user)}>
                          <strong>{user.name}</strong>
                          <span>@{user.username}</span>
                        </button>
                      </td>
                      <td>{user.platforms.length}</td>
                      <td>{user.publicProfile ? "Yes" : "No"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {users.length === 0 && <div className="admin-empty">No accounts match that search.</div>}
            </div>
            {selected && (
              <aside className="admin-user-detail">
                <h3>{selected.name}</h3>
                <p>@{selected.username}</p>
                <p>{selected.email}</p>
                <p>{selected.githubUsername ? `GitHub ${selected.githubUsername}` : "GitHub not connected"}</p>
                <button type="button" className="btn btn-secondary" disabled={busy === selected.id} onClick={() => setPublic(selected, !selected.publicProfile)}>
                  {selected.publicProfile ? "Hide public profile" : "Publish public profile"}
                </button>
                <ul>
                  {selected.platforms.map((platform) => (
                    <li key={platform.platformName}>
                      <span>{platform.platformName} · {platform.platformUsername}{platform.verified ? " · Verified" : ""}</span>
                      <button type="button" className="btn btn-secondary" disabled={busy === `${selected.id}:${platform.platformName}`} onClick={() => removePlatform(selected, platform.platformName)}>
                        Remove
                      </button>
                    </li>
                  ))}
                  {selected.platforms.length === 0 && <li>No platforms connected.</li>}
                </ul>
              </aside>
            )}
          </div>
        </section>
      )}

      {!loading && tab === "feedback" && (
        <section className="admin-card">
          <div className="admin-card-head">
            <div>
              <p className="eyebrow">Feedback</p>
              <h2>Homepage reviews</h2>
              <p className="lead">{feedbacks.filter((item) => item.isValid).length} published of {feedbacks.length} submitted.</p>
            </div>
            <div className="admin-feedback-toolbar">
              <div className="admin-filters swipe-x" role="tablist" aria-label="Feedback filters">
                {[["all", "All"], ["published", "Published"], ["hidden", "Hidden"]].map(([value, label]) => (
                  <button key={value} type="button" className={`btn ${filter === value ? "btn-primary" : "btn-secondary"}`} onClick={() => setFilter(value)}>{label}</button>
                ))}
              </div>
              <button type="button" className="btn btn-primary" onClick={() => setAddOpen(true)}>Add</button>
            </div>
          </div>
          {addOpen ? (
            <div
              className="admin-dialog-backdrop"
              role="presentation"
              onClick={(event) => {
                if (event.target === event.currentTarget && busy !== "create-feedback") closeAdd();
              }}
            >
              <div className="admin-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-add-review-title">
                <div className="admin-dialog-head">
                  <h3 id="admin-add-review-title">Add a review</h3>
                  <button type="button" className="btn btn-secondary" disabled={busy === "create-feedback"} onClick={closeAdd}>Close</button>
                </div>
                <form className="admin-create-form" onSubmit={createFeedback}>
                  <div className="field">
                    <label htmlFor="admin-feedback-username">Username</label>
                    <input
                      id="admin-feedback-username"
                      value={newUsername}
                      onChange={(event) => setNewUsername(event.target.value)}
                      autoComplete="off"
                      required
                      autoFocus
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="admin-feedback-note">Short note</label>
                    <textarea
                      id="admin-feedback-note"
                      rows="3"
                      maxLength={50}
                      value={newNote}
                      onChange={(event) => setNewNote(event.target.value)}
                      required
                    />
                    <p className="field-hint">{newNote.trim().length}/50 characters. Notes of 5 or more can be published on the homepage.</p>
                  </div>
                  <label className="admin-create-publish">
                    <input type="checkbox" checked={newPublished} onChange={(event) => setNewPublished(event.target.checked)} />
                    Publish on the homepage
                  </label>
                  <button className="btn btn-primary" type="submit" disabled={busy === "create-feedback"}>
                    {busy === "create-feedback" ? "Saving…" : "Add review"}
                  </button>
                </form>
              </div>
            </div>
          ) : null}
          {visibleFeedbacks.length === 0 ? (
            <div className="admin-empty">No reviews in this view.</div>
          ) : (
            <div className="admin-feedback-list">
              {visibleFeedbacks.map((feedback) => (
                <article key={feedback._id} className="admin-feedback-row">
                  {editingId === feedback._id ? (
                    <form className="admin-feedback-edit" onSubmit={(event) => saveEdit(event, feedback._id)}>
                      <div className="admin-feedback-top">
                        <strong>Edit review</strong>
                        <span className={`admin-status ${feedback.isValid ? "is-published" : "is-hidden"}`}>{feedback.isValid ? "Published" : "Hidden"}</span>
                      </div>
                      <div className="field">
                        <label htmlFor={`edit-feedback-username-${feedback._id}`}>Username</label>
                        <input
                          id={`edit-feedback-username-${feedback._id}`}
                          value={editUsername}
                          onChange={(event) => setEditUsername(event.target.value)}
                          autoComplete="off"
                          required
                        />
                      </div>
                      <div className="field">
                        <label htmlFor={`edit-feedback-note-${feedback._id}`}>Short note</label>
                        <textarea
                          id={`edit-feedback-note-${feedback._id}`}
                          rows="3"
                          maxLength={50}
                          value={editNote}
                          onChange={(event) => setEditNote(event.target.value)}
                          required
                        />
                        <p className="field-hint">{editNote.trim().length}/50 characters. Notes of 5 or more can be published on the homepage.</p>
                      </div>
                      <div className="admin-feedback-actions">
                        <button className="btn btn-primary" type="submit" disabled={busy === `edit-${feedback._id}`}>
                          {busy === `edit-${feedback._id}` ? "Saving…" : "Save"}
                        </button>
                        <button className="btn btn-secondary" type="button" disabled={busy === `edit-${feedback._id}`} onClick={cancelEdit}>
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div>
                      <div className="admin-feedback-top">
                        <strong>{feedback.username}</strong>
                        <span className={`admin-status ${feedback.isValid ? "is-published" : "is-hidden"}`}>{feedback.isValid ? "Published" : "Hidden"}</span>
                      </div>
                      <p>{feedback.content}</p>
                    </div>
                  )}
                  {editingId === feedback._id ? null : (
                    <div className="admin-feedback-actions">
                      <button type="button" className={`btn ${feedback.isValid ? "btn-secondary" : "btn-primary"}`} disabled={busy === feedback._id || busy === `edit-${feedback._id}` || busy === `delete-${feedback._id}`} onClick={() => updateFeedback(feedback._id, !feedback.isValid)}>
                        {busy === feedback._id ? "Saving…" : feedback.isValid ? "Hide" : "Publish"}
                      </button>
                      <button type="button" className="btn btn-secondary" disabled={Boolean(busy)} onClick={() => startEdit(feedback)}>
                        Edit
                      </button>
                      {confirmDeleteId === feedback._id ? (
                        <>
                          <button type="button" className="btn btn-primary" disabled={busy === `delete-${feedback._id}`} onClick={() => deleteFeedback(feedback)}>
                            {busy === `delete-${feedback._id}` ? "Deleting…" : "Confirm delete"}
                          </button>
                          <button type="button" className="btn btn-secondary" disabled={busy === `delete-${feedback._id}`} onClick={() => setConfirmDeleteId("")}>
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button type="button" className="btn btn-secondary" disabled={Boolean(busy)} onClick={() => { setEditingId(""); setConfirmDeleteId(feedback._id); }}>
                          Delete
                        </button>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {!loading && tab === "activity" && (
        <section className="admin-card">
          <div className="admin-card-head">
            <div>
              <p className="eyebrow">Activity</p>
              <h2>Who opened the site</h2>
              <p className="lead">First-party visits, page views, and clicks. Signed-in people show their name. Everyone else keeps a session id.</p>
            </div>
          </div>
          {sectionLoading === "activity" && !activity ? (
            <div className="admin-empty"><LoaderCircle size={20} className="notice-spin" /> Loading activity…</div>
          ) : activity ? (
            <>
              <div className="admin-stats">
                {[
                  ["Opens", activity.totals?.opens || 0],
                  ["Page views", activity.totals?.pageViews || 0],
                  ["Clicks", activity.totals?.clicks || 0],
                  ["Visitors", activity.totals?.visitors || 0],
                ].map(([label, value]) => (
                  <div key={label}>
                    <small>{label}</small>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
              <div className="admin-split">
                <div>
                  <h2>Page views</h2>
                  {(activity.pageViews || []).length === 0 ? (
                    <div className="admin-empty">No page views yet.</div>
                  ) : (
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead><tr><th>Path</th><th>Views</th></tr></thead>
                        <tbody>
                          {activity.pageViews.map((row) => (
                            <tr key={row.path}><td>{row.path}</td><td>{row.count}</td></tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
                <div>
                  <h2>Clicks</h2>
                  {(activity.clicks || []).length === 0 ? (
                    <div className="admin-empty">No clicks yet.</div>
                  ) : (
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead><tr><th>Target</th><th>Clicks</th></tr></thead>
                        <tbody>
                          {activity.clicks.map((row) => (
                            <tr key={`${row.tag}:${row.label}`}><td>{row.label}{row.tag ? ` · ${row.tag}` : ""}</td><td>{row.count}</td></tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
              <h2>Recent activity</h2>
              {(activity.recent || []).length === 0 ? (
                <div className="admin-empty">No visits recorded yet.</div>
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>When</th><th>Who</th><th>Event</th><th>Where</th></tr></thead>
                    <tbody>
                      {activity.recent.map((event) => (
                        <tr key={event.id}>
                          <td>{formatWhen(event.createdAt)}</td>
                          <td>{whoLabel(event.who)}</td>
                          <td>{event.type === "page_view" ? "Page view" : event.type === "open" ? "Open" : "Click"}</td>
                          <td>{event.type === "click" ? `${event.clickLabel || "Click"} · ${event.path}` : event.path}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : (
            <div className="admin-empty">Activity could not be loaded.</div>
          )}
        </section>
      )}

      {!loading && tab === "support" && (
        <section className="admin-card">
          <div className="admin-card-head">
            <div>
              <p className="eyebrow">Support</p>
              <h2>Contact queries</h2>
              <p className="lead">
                {support?.emailConfigured
                  ? "Messages from the contact form are stored here and emailed to the site owner."
                  : `Messages are stored here. Email is not configured${support?.emailReason ? `: ${support.emailReason}` : "."}`}
              </p>
            </div>
          </div>
          {sectionLoading === "support" && !support ? (
            <div className="admin-empty"><LoaderCircle size={20} className="notice-spin" /> Loading queries…</div>
          ) : (support?.queries || []).length === 0 ? (
            <div className="admin-empty">No support queries yet.</div>
          ) : (
            <div className="admin-feedback-list">
              {support.queries.map((item) => (
                <article key={item.id} className="admin-feedback-row support-thread">
                  <div className="admin-support-thread">
                    <div className="admin-feedback-top">
                      <strong>{item.name}</strong>
                      <span className={`admin-status is-${item.status || "open"}`}>{item.status || "open"}</span>
                      <span className={`admin-status ${item.emailStatus === "sent" ? "is-published" : "is-hidden"}`}>{mailLabel(item.emailStatus)}</span>
                    </div>
                    <p>{item.email}{item.username ? ` · @${item.username}` : ""} · {formatWhen(item.createdAt)}</p>
                    <p className="admin-query-message">{item.message}</p>
                    {item.emailError ? <p>{item.emailError}</p> : null}
                    {(item.replies || []).length > 0 ? (
                      <ol className="support-replies">
                        {item.replies.map((reply) => (
                          <li key={reply.id}>
                            <strong>Reply</strong>
                            <span>{formatWhen(reply.createdAt)}</span>
                            <p>{reply.message}</p>
                          </li>
                        ))}
                      </ol>
                    ) : null}
                    <form
                      className="admin-reply-form"
                      onSubmit={(event) => {
                        event.preventDefault();
                        updateQuery(item, {
                          reply: replyDrafts[item.id] || "",
                          status: statusDrafts[item.id] || item.status || "open",
                        });
                      }}
                    >
                      <label htmlFor={`reply-${item.id}`}>Reply</label>
                      <textarea
                        id={`reply-${item.id}`}
                        rows="3"
                        value={replyDrafts[item.id] || ""}
                        onChange={(event) => setReplyDrafts((current) => ({ ...current, [item.id]: event.target.value }))}
                      />
                      <label htmlFor={`status-${item.id}`}>Status</label>
                      <select
                        id={`status-${item.id}`}
                        value={statusDrafts[item.id] || item.status || "open"}
                        onChange={(event) => setStatusDrafts((current) => ({ ...current, [item.id]: event.target.value }))}
                      >
                        <option value="open">Open</option>
                        <option value="pending">Pending</option>
                        <option value="closed">Closed</option>
                      </select>
                      <div className="admin-reply-actions">
                        <button className="btn btn-primary" type="submit" disabled={busy === item.id}>
                          {busy === item.id ? "Saving…" : "Save reply and status"}
                        </button>
                        <button
                          className="btn btn-secondary"
                          type="button"
                          disabled={busy === item.id}
                          onClick={() => updateQuery(item, { status: "closed" })}
                        >
                          Close query
                        </button>
                      </div>
                    </form>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {!loading && tab === "platforms" && (
        <>
          <PostingRandomString />
          <section className="admin-card">
            <p className="eyebrow">Service</p>
            <h2>What this portal can change</h2>
            <p className="lead">Hide a public profile, remove a connected platform, and publish, hide, edit, or delete homepage reviews. Platform stats themselves stay with each member.</p>
          </section>
        </>
      )}
    </div>
  );
};

export default AdminPanel;
