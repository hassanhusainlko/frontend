import { PROGRESS_STEPS } from "./orderFlow";

/** Horizontal milestone tracker (vertical on phones). `current` is a 0-based step index. */
export default function OrderProgress({ current }) {
  return (
    <ol className="track" style={{ "--track-steps": PROGRESS_STEPS.length }} aria-label="Order progress">
      {PROGRESS_STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li
            key={label}
            className={`track-step${done ? " is-done" : ""}${active ? " is-current" : ""}`}
            aria-current={active ? "step" : undefined}
          >
            <span className="track-dot" aria-hidden="true">
              {done ? <i className="fa-solid fa-check"></i> : i + 1}
            </span>
            <span className="track-label">
              {label}
              <span className="visually-hidden">{done ? " (completed)" : active ? " (current step)" : ""}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
