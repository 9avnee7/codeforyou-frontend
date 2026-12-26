import { useContext } from "react";
import { CheckCircle2, CircleAlert, LoaderCircle } from "lucide-react";
import { GlobalContext } from "../..";

export default function NoticeDialog() {
  const { notice, setNotice } = useContext(GlobalContext);

  if (!notice) return null;

  const isLoading = notice.status === "loading";
  const Icon = notice.status === "success" ? CheckCircle2 : notice.status === "error" ? CircleAlert : LoaderCircle;

  return (
    <div className="notice-backdrop" role="presentation">
      <div
        className={`notice-dialog notice-${notice.status}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="notice-title"
        aria-describedby="notice-message"
      >
        <div className="notice-icon" aria-hidden="true">
          <Icon size={22} className={isLoading ? "notice-spin" : ""} />
        </div>
        <h2 id="notice-title">{notice.title}</h2>
        <p id="notice-message">{notice.message}</p>
        {!isLoading && (
          <button className="btn btn-primary" type="button" onClick={() => setNotice(null)}>
            {notice.status === "success" ? "Done" : "Close"}
          </button>
        )}
      </div>
    </div>
  );
}
