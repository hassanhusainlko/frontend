/**
 * Brand spinner. `size="sm"` renders inline (e.g. inside buttons);
 * pass `label` to show visible text next to it.
 */
export default function Spinner({ size = "md", label, className = "" }) {
  const spinner = (
    <span
      className={`spinner-royal${size === "sm" ? " spinner-royal-sm" : ""}`}
      role={label ? undefined : "status"}
      aria-label={label ? undefined : "Loading"}
    />
  );
  if (!label) return <span className={className}>{spinner}</span>;
  return (
    <span className={`d-inline-flex align-items-center gap-2 ${className}`} role="status">
      {spinner}
      <span>{label}</span>
    </span>
  );
}

/** Full-page loading state, offset below the navbar. */
export function PageSpinner({ label = "Loading…" }) {
  return (
    <div className="page-shell d-flex flex-column align-items-center justify-content-start text-center" role="status">
      <span className="spinner-royal mt-5 mb-3" aria-hidden="true" />
      <p className="text-royal-muted">{label}</p>
    </div>
  );
}
