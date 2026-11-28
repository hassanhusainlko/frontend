import { useNavigate } from "react-router-dom";

export default function QuoteGenerator() {
  const navigate = useNavigate();

  return (
    <div
      className="card-royal p-4 mb-4"
      style={{
        background: "linear-gradient(135deg, var(--color-bg-card) 0%, rgba(var(--brand-rgb), 0.08) 100%)",
        border: "1px solid var(--color-border-gold)",
      }}
    >
      <div className="d-flex align-items-start gap-3">
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            background: "var(--gradient-royal)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <i className="fa-solid fa-file-invoice-dollar" style={{ color: "#FFFFFF", fontSize: "1.1rem" }} aria-hidden="true"></i>
        </div>
        <div className="flex-grow-1">
          <h2 style={{ color: "var(--color-primary-dark)", marginBottom: "0.25rem", fontFamily: "var(--font-heading)", fontSize: "1.2rem" }}>
            Request a Custom Quote
          </h2>
          <p className="text-royal-muted mb-3" style={{ fontSize: "0.88rem" }}>
            Upload your document and get a personalized price estimate from our team within 24 hours.
          </p>
          <button
            className="btn-gold"
            onClick={() => navigate("/dashboard/quote-request")}
          >
            <i className="fa-solid fa-wand-magic-sparkles me-2"></i>Start Quote Request
          </button>
        </div>
      </div>
    </div>
  );
}
