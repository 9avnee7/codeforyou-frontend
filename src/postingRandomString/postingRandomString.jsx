import { useContext, useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { API_URL } from "../config";
import { GlobalContext } from "..";

const PostingRandomString = () => {
  const { setNotice } = useContext(GlobalContext);
  const [status, setStatus] = useState("checking");
  const [checkedAt, setCheckedAt] = useState("");
  const [sampleUser, setSampleUser] = useState("");
  const [loading, setLoading] = useState(false);

  const checkLookup = async ({ announce } = { announce: false }) => {
    setLoading(true);
    if (announce) {
      setNotice({
        status: "loading",
        title: "Checking GFG lookup",
        message: "Reading a public GeeksforGeeks profile to confirm saves can fetch stats.",
      });
    }

    try {
      const res = await fetch(`${API_URL}/api/gfg-status`);
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setStatus("missing");
        setSampleUser("");
        if (announce) {
          setNotice({
            status: "error",
            title: "GFG lookup failed",
            message: data.error || "GeeksforGeeks did not return a public profile.",
          });
        }
        return;
      }

      setStatus("ready");
      setSampleUser(data.sampleUser || "");
      setCheckedAt(data.checkedAt || new Date().toISOString());
      if (announce) {
        setNotice({
          status: "success",
          title: "GFG lookup is working",
          message: "Profile saves can read public GeeksforGeeks stats again.",
        });
      }
    } catch (error) {
      console.error("Error checking GFG lookup:", error);
      setStatus("missing");
      if (announce) {
        setNotice({
          status: "error",
          title: "GFG lookup failed",
          message: "The check failed. Try again in a moment.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkLookup();
  }, []);

  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <div>
          <p className="eyebrow">GeeksforGeeks</p>
          <h2>Profile lookup</h2>
          <p className="lead">
            GFG profile saves read public stats directly. Use this check if those saves start failing.
          </p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => checkLookup({ announce: true })} disabled={loading}>
          {loading ? (
            <>
              <LoaderCircle size={16} className="notice-spin" />
              Checking…
            </>
          ) : (
            "Check GFG lookup"
          )}
        </button>
      </div>
      <dl className="admin-meta">
        <div>
          <dt>Status</dt>
          <dd>{status === "checking" ? "Checking…" : status === "ready" ? "Ready" : "Unavailable"}</dd>
        </div>
        <div>
          <dt>Sample profile</dt>
          <dd className="admin-token">{sampleUser || "Not confirmed"}</dd>
        </div>
        <div>
          <dt>Last checked</dt>
          <dd>{checkedAt ? new Date(checkedAt).toLocaleString() : "Not recorded"}</dd>
        </div>
      </dl>
    </section>
  );
};

export default PostingRandomString;
