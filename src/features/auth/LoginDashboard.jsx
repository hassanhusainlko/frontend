import { useState } from "react";
import { Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { useLoginMutation } from "./authApi";
import PasswordInput from "../../components/ui/PasswordInput";
import Spinner from "../../components/ui/Spinner";

export default function LoginDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const registered = searchParams.get("registered") === "1";
  const passwordReset = searchParams.get("reset") === "1";

  const [loginMutation, { isLoading }] = useLoginMutation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  const fromLocation = location.state?.from;
  const from = fromLocation
    ? `${fromLocation.pathname}${fromLocation.search || ""}${fromLocation.hash || ""}`
    : "/dashboard";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Email and password are required.");
      return;
    }

    try {
      // Stores the access token; Layout then loads the user profile.
      await loginMutation({ email, password }).unwrap();
      navigate(from, { replace: true });
    } catch (err) {
      const message =
        err?.data?.detail ||
        err?.data?.non_field_errors?.[0] ||
        err?.data?.message ||
        "Invalid email or password.";
      setError(message);
    }
  };

  return (
    <div className="auth-page">
      {/* Home button */}
      <Link to="/" className="auth-back-link">
        <i className="fa-solid fa-arrow-left" style={{ fontSize: "0.8rem" }} aria-hidden="true"></i>
        Home
      </Link>

      <div className="auth-card">
        <div className="auth-card-header">
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              background: "var(--gradient-royal)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1rem",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <i className="fa-regular fa-circle-user" style={{ color: "#FFFFFF", fontSize: "1.75rem" }}></i>
          </div>
          <h1>Welcome Back</h1>
          <p>Sign in to your TexScript account</p>
        </div>

        {/* Post-registration notice */}
        {registered && (
          <div className="alert-royal-info mb-3">
            <i className="fa-solid fa-envelope-circle-check me-2"></i>
            Account created! Please check your email to activate your account before logging in.
          </div>
        )}

        {/* Post-reset notice */}
        {passwordReset && (
          <div className="alert-royal-success mb-3">
            <i className="fa-solid fa-check-circle me-2"></i>
            Password reset successful! You can now log in with your new password.
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Email */}
          <div className="mb-3">
            <label className="form-label-royal" htmlFor="login-email-address">
              <i className="fa-regular fa-envelope pe-2"></i>Email Address
            </label>
            <input id="login-email-address"
              type="email"
              className="form-control form-control-royal"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          {/* Password */}
          <div className="mb-1">
            <label className="form-label-royal" htmlFor="login-password">
              <i className="fa-solid fa-lock pe-2"></i>Password
            </label>
            <PasswordInput id="login-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <div className="text-end mb-3">
            <Link
              to="/forgot-password"
              className="text-decoration-none"
              style={{ fontSize: "0.85rem", color: "var(--color-gold)" }}
            >
              Forgot Password?
            </Link>
          </div>

          {error && (
            <div className="alert-royal-error mb-3" role="alert">{error}</div>
          )}

          <button
            type="submit"
            className="btn-gold w-100 mb-3"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Spinner size="sm" className="me-2" />
                Signing In...
              </>
            ) : (
              <>
                <i className="fa-regular fa-paper-plane me-2"></i>Sign In
              </>
            )}
          </button>

          <div
            className="text-center py-2 px-3"
            style={{
              background: "rgba(0,0,0,0.04)",
              borderRadius: "var(--radius-pill)",
              color: "var(--color-text-muted)",
              fontSize: "0.9rem",
            }}
          >
            New to TexScript?{" "}
            <Link to="/register" className="text-gold text-decoration-none fw-semibold">
              Create Account
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
