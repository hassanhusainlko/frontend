/** Wizard progress: numbered dots joined by lines. `current` is 1-based. */
export default function StepIndicator({ steps, current, maxWidth = 340 }) {
  return (
    <ol className="step-indicator" style={{ maxWidth }} aria-label="Progress">
      {steps.map((label, idx) => {
        const stepNum = idx + 1;
        const isDone = stepNum < current;
        const isActive = stepNum === current;
        return (
          <li
            key={label}
            className="step-indicator-item"
            aria-current={isActive ? "step" : undefined}
          >
            <div className="step-indicator-step">
              <div className={`wizard-step-dot ${isActive ? "active" : ""} ${isDone ? "done" : ""}`}>
                {isDone ? <i className="fa-solid fa-check" style={{ fontSize: "0.7rem" }} aria-hidden="true"></i> : stepNum}
              </div>
              <div className={`step-indicator-label${isActive ? " active" : ""}`}>
                {label}
                {isDone && <span className="visually-hidden"> (completed)</span>}
              </div>
            </div>
            {idx < steps.length - 1 && (
              <div className={`wizard-step-line ${isDone ? "done" : ""}`} aria-hidden="true"></div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
