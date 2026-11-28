import { Link } from "react-router-dom";

const SERVICES = [
  {
    icon: "fa-file-pen",
    title: "LaTeX Services",
    desc: "Word/PDF to LaTeX conversion, editing & formatting",
    path: "/orders/create-latex",
    bg: "rgba(30,41,59,0.07)",
    iconColor: "var(--color-primary)",
  },
  {
    icon: "fa-chart-line",
    title: "Data Analysis",
    desc: "Statistical analysis, charts & research reports",
    path: "/orders/create-data-analysis",
    bg: "rgba(var(--brand-rgb),0.07)",
    iconColor: "var(--color-crimson)",
  },
];

export default function OrderTypeButtons() {
  return (
    <div className="card-royal p-3 mb-4">
      <h2 style={{ color: "var(--color-text-muted)", fontSize: "0.78rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.75rem" }}>
        Place a New Order
      </h2>
      <div className="row g-3">
        {SERVICES.map((s) => (
          <div className="col-sm-6" key={s.path}>
            <Link to={s.path} className="service-tile" style={{ "--tile-bg": s.bg }}>
              <div style={{
                width: 40, height: 40, borderRadius: "var(--radius-sm)",
                background: s.bg, display: "flex", alignItems: "center",
                justifyContent: "center", flexShrink: 0,
              }}>
                <i className={`fa-solid ${s.icon}`} style={{ color: s.iconColor, fontSize: "1rem" }} aria-hidden="true"></i>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, color: "var(--color-text-primary)", fontSize: "0.9rem", marginBottom: "0.2rem" }}>{s.title}</div>
                <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", lineHeight: 1.4 }}>{s.desc}</div>
              </div>
              <i className="fa-solid fa-arrow-right" style={{ color: "var(--color-text-muted)", fontSize: "0.78rem", marginTop: "0.25rem", flexShrink: 0 }} aria-hidden="true"></i>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
