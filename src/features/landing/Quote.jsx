import { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { PRIORITY_OPTIONS, getPriorityLabel } from "../../constants/orderTypes";

// Indicative only — the real price comes from the quote request.
const RATE_PER_PAGE = { standard: 5, urgent: 10 }; // ₹
// Turnaround per block of up to 30 pages, on normal working days.
const PAGES_PER_BLOCK = 30;
const DAYS_PER_BLOCK = { standard: [3, 4], urgent: [1, 2] };

export default function Quote() {
  const token = useSelector((state) => state.auth.token);

  const [form, setForm] = useState({ documentType: "", serviceType: "", pages: "" });
  const [result, setResult] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
    setResult(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const pages = Number(form.pages);
    if (!form.documentType || !form.serviceType || !pages) return;

    const blocks = Math.ceil(pages / PAGES_PER_BLOCK);
    const [minDays, maxDays] = DAYS_PER_BLOCK[form.serviceType];
    setResult({
      price: pages * RATE_PER_PAGE[form.serviceType],
      days: `${blocks * minDays}–${blocks * maxDays}`,
    });
  };

  const selectClass = "form-select form-select-royal";
  const inputClass = "form-control form-control-royal";

  return (
    <section id="quote" className="section-royal">
      <div className="container">
        <div className="text-center mb-5">
          <div className="d-flex align-items-center justify-content-center gap-3 mb-2">
            <div style={{ flex: 1, height: 1, background: "var(--color-border)" }}></div>
            <h2 className="section-heading-gold mb-0">Instant Quote Estimate</h2>
            <div style={{ flex: 1, height: 1, background: "var(--color-border)" }}></div>
          </div>
          <p className="text-royal-muted">
            Get a quick price estimate. For an exact quote, use our full quote request form.
          </p>
        </div>

        <div className="card-royal p-4 p-md-5" style={{ maxWidth: 860, margin: "0 auto" }}>
          <form onSubmit={handleSubmit}>
            <div className="row g-3 align-items-end">
              <div className="col-12 col-sm-6 col-lg-3">
                <label className="form-label-royal" htmlFor="quote-calc-document-type">Document Type</label>
                <select id="quote-calc-document-type" name="documentType" className={selectClass} value={form.documentType} onChange={handleChange}>
                  <option value="">Select type</option>
                  <option>Research Paper</option>
                  <option>Thesis</option>
                  <option>Dissertation</option>
                </select>
              </div>
              <div className="col-12 col-sm-6 col-lg-3">
                <label className="form-label-royal" htmlFor="quote-calc-service-type">Service Type</label>
                <select id="quote-calc-service-type" name="serviceType" className={selectClass} value={form.serviceType} onChange={handleChange}>
                  <option value="">Select priority</option>
                  {PRIORITY_OPTIONS.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
              <div className="col-12 col-sm-6 col-lg-3">
                <label className="form-label-royal" htmlFor="quote-calc-number-of-pages">Number of Pages</label>
                <input id="quote-calc-number-of-pages" type="number" name="pages" min="1" className={inputClass}
                  placeholder="e.g. 15" value={form.pages} onChange={handleChange} />
              </div>
              <div className="col-12 col-sm-6 col-lg-3">
                <button type="submit" className="btn-gold w-100">
                  <i className="fa-solid fa-calculator me-2"></i>Calculate
                </button>
              </div>
            </div>
          </form>

          {result && (
            <div
              className="mt-4 p-4 fade-up"
              aria-live="polite"
              style={{
                background: "var(--gradient-royal)",
                borderRadius: "var(--radius-md)",
                border: "1px solid rgba(255,255,255,0.15)",
              }}
            >
              <div className="row g-3 align-items-center">
                <div className="col-12 col-md-8">
                  <div className="d-flex gap-4 flex-wrap">
                    <div>
                      <div style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.78rem" }}>Document Type</div>
                      <div style={{ color: "#FFFFFF", fontWeight: 600 }}>{form.documentType}</div>
                    </div>
                    <div>
                      <div style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.78rem" }}>Priority</div>
                      <div style={{ color: "#FFFFFF", fontWeight: 600 }}>{getPriorityLabel(form.serviceType)}</div>
                    </div>
                    <div>
                      <div style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.78rem" }}>Est. Price</div>
                      <div style={{ color: "#FFFFFF", fontWeight: 700, fontSize: "1.1rem" }}>₹{result.price}</div>
                    </div>
                    <div>
                      <div style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.78rem" }}>Est. Delivery</div>
                      <div style={{ color: "rgba(255,255,255,0.9)", fontWeight: 600 }}>{result.days} Business Days</div>
                    </div>
                  </div>
                  <p style={{ color: "rgba(255,255,255,0.85)", marginBottom: 0, marginTop: "0.5rem", fontSize: "0.8rem" }}>
                    * This is a rough estimate. For exact pricing, use the full quote request.
                  </p>
                </div>
                <div className="col-12 col-md-4 text-md-end">
                  <Link
                    to={token ? "/dashboard/quote-request" : "/register"}
                    style={{
                      textDecoration: "none",
                      display: "inline-block",
                      background: "#FFFFFF",
                      color: "var(--color-crimson)",
                      fontWeight: 700,
                      padding: "0.6rem 1.6rem",
                      borderRadius: "var(--radius-pill)",
                      fontSize: "0.9rem",
                      transition: "box-shadow var(--transition-fast)",
                    }}
                  >
                    <i className="fa-solid fa-arrow-right me-2"></i>
                    {token ? "Request Full Quote" : "Get Started"}
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
