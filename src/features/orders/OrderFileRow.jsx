import { useState } from "react";
import { useStore } from "react-redux";
import Spinner from "../../components/ui/Spinner";
import { getFileTypeLabel } from "../../constants/orderTypes";
import { downloadProtectedFile } from "../../utils/downloadFile";
import { formatDate } from "../../utils/format";

// Files the team uploads (vs. files the client sent).
const TEAM_FILE_ICON = { preview: "fa-eye", revision: "fa-rotate", final: "fa-box-archive" };

/**
 * One file in an order. The API never exposes raw storage URLs: each file has
 * a protected `download_url` (null + `is_locked` for the final deliverable
 * until the order is fully paid).
 */
export default function OrderFileRow({ file, orderId }) {
  const store = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const typeLabel = getFileTypeLabel(file.file_type);
  // Use a real filename if the API ever provides one; otherwise a readable label.
  const displayName = file.file_name || file.original_name || `${typeLabel} — v${file.version ?? 1}`;
  const fallbackName = `order-${orderId}-${file.file_type || "file"}-v${file.version ?? 1}`;
  const locked = file.is_locked || !file.download_url;
  const teamIcon = TEAM_FILE_ICON[file.file_type];

  const handleDownload = async () => {
    setError("");
    setBusy(true);
    try {
      await downloadProtectedFile(store, file.download_url, fallbackName);
    } catch (err) {
      setError(err.message || "Download failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="file-row">
      <div className="file-row-grid">
        <span
          className={`file-row-icon${locked ? " is-locked" : teamIcon ? " is-team" : ""}`}
          aria-hidden="true"
        >
          <i className={`fa-solid ${locked ? "fa-lock" : teamIcon || "fa-file-lines"}`}></i>
        </span>
        <div className="file-row-main">
          <span className="file-row-name">{displayName}</span>
          <span className="file-row-meta">
            <span>{teamIcon ? "From our team" : "Uploaded by you"}</span>
            {file.uploaded_at && <span>· {formatDate(file.uploaded_at)}</span>}
          </span>
        </div>
        {locked ? (
          <span className="file-row-locked">
            <i className="fa-solid fa-lock" aria-hidden="true"></i>
            {file.file_type === "final" ? "Available after final payment" : "Not available"}
          </span>
        ) : (
          <button
            type="button"
            className="btn-outline-gold btn-compact"
            onClick={handleDownload}
            disabled={busy}
            aria-label={`Download ${displayName}`}
          >
            {busy ? (
              <><Spinner size="sm" />Downloading…</>
            ) : (
              <><i className="fa-solid fa-download" aria-hidden="true"></i>Download</>
            )}
          </button>
        )}
      </div>
      {error && (
        <div className="alert-royal-error mt-2 mb-0" role="alert" style={{ fontSize: "0.82rem", padding: "0.45rem 0.75rem" }}>
          {error}
        </div>
      )}
    </div>
  );
}
