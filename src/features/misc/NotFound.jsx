import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="page-shell d-flex justify-content-center">
      <div className="card-royal p-4 p-md-5 text-center" style={{ maxWidth: 520 }}>
        <p className="hero-stat-num mb-2" style={{ fontSize: "3rem", color: "var(--brand)", fontWeight: 800 }} aria-hidden="true">
          404
        </p>
        <h1 className="page-title mb-2">Page not found</h1>
        <p className="text-royal-muted mb-4">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
        <div className="d-flex gap-2 justify-content-center flex-wrap">
          <Link to="/" className="btn-gold text-decoration-none">Go home</Link>
          <Link to="/dashboard" className="btn-outline-gold text-decoration-none">Dashboard</Link>
        </div>
      </div>
    </div>
  );
}
