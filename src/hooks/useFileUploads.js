import { useCallback, useState } from "react";
import { useStore } from "react-redux";
import { API_URL } from "../config/env";
import { refreshSession } from "../app/api";

const newRow = (fileType) => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  file: null,
  fileType,
  progress: 0,
  status: "idle", // idle | uploading | done | error
});

const errorMessage = (xhr) => {
  try {
    const body = JSON.parse(xhr.responseText);
    return body.detail || body.message || Object.values(body).flat().join(" ") || "Upload failed.";
  } catch {
    return xhr.status ? `Upload failed (HTTP ${xhr.status}).` : "Upload failed.";
  }
};

/**
 * File-row state + sequential upload to /orders/orders/:id/upload-file/ with
 * per-file progress. `uploadAll` rejects on the first failure so callers can
 * keep the user on the page and show the error.
 */
export function useFileUploads(defaultType = "client_main_file") {
  const store = useStore();
  const [files, setFiles] = useState(() => [newRow(defaultType)]);
  const [isUploading, setIsUploading] = useState(false);

  const patch = useCallback((id, changes) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...changes } : f)));
  }, []);

  const setFileAt = (idx, file) =>
    setFiles((prev) => prev.map((f, i) => (i === idx ? { ...f, file, status: "idle", progress: 0 } : f)));
  const setTypeAt = (idx, fileType) =>
    setFiles((prev) => prev.map((f, i) => (i === idx ? { ...f, fileType } : f)));
  const addRow = () => setFiles((prev) => [...prev, newRow(defaultType)]);
  const removeRow = (id) => setFiles((prev) => prev.filter((f) => f.id !== id));
  const reset = () => setFiles([newRow(defaultType)]);

  const sendOnce = (orderId, entry, token) =>
    new Promise((resolve, reject) => {
      const fd = new FormData();
      fd.append("file", entry.file);
      fd.append("file_type", entry.fileType);
      const xhr = new XMLHttpRequest();
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) patch(entry.id, { progress: Math.round((e.loaded / e.total) * 100) });
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          patch(entry.id, { status: "done", progress: 100 });
          resolve();
        } else if (xhr.status === 401) {
          resolve("unauthorized");
        } else {
          patch(entry.id, { status: "error" });
          reject(new Error(errorMessage(xhr)));
        }
      };
      xhr.onerror = () => {
        patch(entry.id, { status: "error" });
        reject(new Error("Network error — check your connection and try again."));
      };
      xhr.open("POST", `${API_URL}/orders/orders/${orderId}/upload-file/`);
      if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
      xhr.send(fd);
    });

  /** Uploads one file; on 401 renews the session once and retries. */
  const uploadOne = async (orderId, entry) => {
    const outcome = await sendOnce(orderId, entry, store.getState().auth.token);
    if (outcome !== "unauthorized") return;
    const fresh = await refreshSession(store.dispatch);
    if (!fresh) {
      patch(entry.id, { status: "error" });
      throw new Error("Your session has expired. Please sign in again.");
    }
    patch(entry.id, { progress: 0 });
    const retry = await sendOnce(orderId, entry, fresh);
    if (retry === "unauthorized") {
      patch(entry.id, { status: "error" });
      throw new Error("Your session has expired. Please sign in again.");
    }
  };

  /** Uploads every selected file not already uploaded. Resolves to the count uploaded. */
  const uploadAll = async (orderId) => {
    const pending = files.filter((f) => f.file && f.status !== "done");
    setIsUploading(true);
    try {
      for (const entry of pending) {
        patch(entry.id, { status: "uploading", progress: 0 });
        await uploadOne(orderId, entry);
      }
      return pending.length;
    } finally {
      setIsUploading(false);
    }
  };

  const selectedCount = files.filter((f) => f.file).length;

  return { files, setFileAt, setTypeAt, addRow, removeRow, reset, uploadAll, isUploading, selectedCount };
}
