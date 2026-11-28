import { useState } from "react";

/** Password field with a keyboard-accessible show/hide toggle. Accepts all <input> props. */
export default function PasswordInput({ className = "", ...inputProps }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="password-input">
      <input
        {...inputProps}
        type={visible ? "text" : "password"}
        className={`form-control form-control-royal ${className}`.trim()}
      />
      <button
        type="button"
        className="password-input-toggle"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        aria-controls={inputProps.id}
      >
        <i className={`fa-solid ${visible ? "fa-eye-slash" : "fa-eye"}`} aria-hidden="true"></i>
      </button>
    </div>
  );
}
