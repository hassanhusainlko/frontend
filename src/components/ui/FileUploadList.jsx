/**
 * Editable list of file rows (file + type + progress). State lives in the
 * `useFileUploads` hook; pass its return value as `uploads`.
 */
export default function FileUploadList({ uploads, fileTypes, accept, acceptHint, idPrefix = "upload" }) {
  const { files, setFileAt, setTypeAt, addRow, removeRow, isUploading } = uploads;

  return (
    <>
      <div className="d-flex flex-column gap-3 mb-3">
        {files.map((entry, idx) => {
          const fileId = `${idPrefix}-file-${entry.id}`;
          const typeId = `${idPrefix}-type-${entry.id}`;
          return (
            <div key={entry.id}>
              <div className="d-flex gap-2 align-items-center flex-wrap">
                <label htmlFor={fileId} className="visually-hidden">File {idx + 1}</label>
                <input
                  id={fileId}
                  type="file"
                  className="form-control form-control-royal"
                  style={{ flex: 2, minWidth: 180 }}
                  accept={accept}
                  disabled={isUploading}
                  onChange={(e) => setFileAt(idx, e.target.files[0] || null)}
                />
                <label htmlFor={typeId} className="visually-hidden">File {idx + 1} type</label>
                <select
                  id={typeId}
                  className="form-select form-select-royal"
                  style={{ flex: 1, minWidth: 140 }}
                  value={entry.fileType}
                  disabled={isUploading}
                  onChange={(e) => setTypeAt(idx, e.target.value)}
                >
                  {fileTypes.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
                {files.length > 1 && (
                  <button
                    type="button"
                    className="file-row-remove"
                    onClick={() => removeRow(entry.id)}
                    disabled={isUploading}
                    aria-label={`Remove file ${idx + 1}`}
                  >
                    <i className="fa-solid fa-times" aria-hidden="true"></i>
                  </button>
                )}
              </div>
              {entry.status !== "idle" && (
                <div className="mt-1">
                  <div
                    className="upload-progress"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={entry.progress}
                    aria-label={`File ${idx + 1} upload progress`}
                  >
                    <div className={`upload-progress-bar ${entry.status}`} style={{ width: `${entry.progress}%` }}></div>
                  </div>
                  <span className={`upload-progress-text ${entry.status}`}>
                    {entry.status === "done" && "Uploaded ✓"}
                    {entry.status === "uploading" && `${entry.progress}%`}
                    {entry.status === "error" && "Upload failed"}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button type="button" className="file-row-add" onClick={addRow} disabled={isUploading}>
        <i className="fa-solid fa-plus me-2" aria-hidden="true"></i>Add Another File
      </button>

      {acceptHint && <div className="upload-accept-hint">Accepted: {acceptHint}</div>}
    </>
  );
}
