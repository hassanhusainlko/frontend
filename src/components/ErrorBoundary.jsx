import { Component } from "react";
import { Link } from "react-router-dom";

/**
 * Catches render errors so one broken component can't blank the whole app.
 * Pass `resetKey` (e.g. the current path) to clear the error on navigation.
 */
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Hook an error-reporting service in here (e.g. Sentry) when you add one.
    if (import.meta.env.DEV) console.error(error, info.componentStack);
  }

  componentDidUpdate(prevProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="page-shell d-flex justify-content-center">
        <div className="card-royal p-4 p-md-5 text-center" style={{ maxWidth: 520 }} role="alert">
          <i className="fa-solid fa-triangle-exclamation mb-3" style={{ fontSize: "2rem", color: "#B45309" }} aria-hidden="true"></i>
          <h1 className="page-title mb-2">Something went wrong</h1>
          <p className="text-royal-muted mb-4">
            An unexpected error occurred on this page. Please try again — if it keeps happening,
            contact support.
          </p>
          <div className="d-flex gap-2 justify-content-center flex-wrap">
            <button type="button" className="btn-gold" onClick={() => window.location.reload()}>
              Reload page
            </button>
            <Link to="/" className="btn-outline-gold text-decoration-none" onClick={() => this.setState({ error: null })}>
              Go home
            </Link>
          </div>
        </div>
      </div>
    );
  }
}
