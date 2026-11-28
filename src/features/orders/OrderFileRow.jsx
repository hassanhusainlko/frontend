import { useState } from "react";
import { useStore } from "react-redux";
import Spinner from "../../components/ui/Spinner";
import { getFileTypeLabel } from "../../constants/orderTypes";
import { downloadProtectedFile } from "../../utils/downloadFile";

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
    <div className="order-file-row">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div className="d-flex align-items-center gap-2" style={{ minWidth: 0, flex: 1 }}>
          <i
            className={`fa-solid ${file.is_locked ? "fa-lock" : "fa-file"}`}
            style={{ color: "var(--color-text-muted)", flexShrink: 0 }}
            aria-hidden="true"
          ></i>
          <span className="order-file-name">{displayName}</span>
        </div>
        <div className="d-flex flex-wrap align-items-center gap-3" style={{ flexShrink: 0 }}>
          <span className="badge-confirmed" style={{ fontSize: "0.72rem" }}>{typeLabel}</span>
          {file.uploaded_at && (
            <span style={{ color: "var(--color-text-muted)", fontSize: "0.75rem" }}>
              {new Date(file.uploaded_at).toLocaleDateString()}
            </span>
          )}
          {file.is_locked || !file.download_url ? (
            <span className="order-file-locked">
              <i className="fa-solid fa-lock me-1" aria-hidden="true"></i>
              {file.file_type === "final" ? "Available after final payment" : "Not available"}
            </span>
          ) : (
            <button
              type="button"
              className="btn-outline-gold"
              style={{ padding: "0.25rem 0.75rem", fontSize: "0.78rem" }}
              onClick={handleDownload}
              disabled={busy}
              aria-label={`Download ${displayName}`}
            >
              {busy ? (
                <><Spinner size="sm" className="me-1" />Downloading…</>
              ) : (
                <><i className="fa-solid fa-download me-1" aria-hidden="true"></i>Download</>
              )}
            </button>
          )}
        </div>
      </div>
      {error && (
        <div className="alert-royal-error mt-2 mb-0" role="alert" style={{ fontSize: "0.8rem", padding: "0.4rem 0.75rem" }}>
          {error}
        </div>
      )}
    </div>
  );
}
