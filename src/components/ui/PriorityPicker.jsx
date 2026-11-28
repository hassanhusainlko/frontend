import { PRIORITY_OPTIONS } from "../../constants/orderTypes";

const META = {
  standard: { icon: "fa-clock", hint: "Standard turnaround" },
  urgent: { icon: "fa-bolt", hint: "Faster delivery" },
};

/** Card-style radio group for order priority. Keyboard: Tab in, arrow keys to switch. */
export default function PriorityPicker({ value, onChange, name = "priority" }) {
  return (
    <fieldset className="mb-4">
      <legend className="form-label-royal">Priority</legend>
      <div className="d-flex gap-3">
        {PRIORITY_OPTIONS.map(({ value: optValue, label }) => {
          const meta = META[optValue] || {};
          const id = `${name}-${optValue}`;
          return (
            <label key={optValue} htmlFor={id} className={`priority-card${value === optValue ? " selected" : ""}`}>
              <input
                id={id}
                type="radio"
                name={name}
                value={optValue}
                checked={value === optValue}
                onChange={(e) => onChange(e.target.value)}
                className="visually-hidden-focusable-input"
              />
              <div>
                <i className={`fa-solid ${meta.icon} me-2`} aria-hidden="true"></i>
                <span className="fw-semibold">{label}</span>
              </div>
              <div className="priority-card-hint">{meta.hint}</div>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
