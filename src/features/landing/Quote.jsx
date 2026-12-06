import { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { PRIORITY_OPTIONS, getPriorityLabel } from "../../constants/orderTypes";
import { formatINR } from "../../utils/format";

// Indicative only — the real price comes from the quote request.
const RATE_PER_PAGE = { standard: 5, urgent: 10 }; // ₹
// Turnaround per block of up to 30 pages, on normal working days.
const PAGES_PER_BLOCK = 30;
const DAYS_PER_BLOCK = { standard: [3, 4], urgent: [1, 2] };

const FIELDS = [
  ["documentType", "a document type"],
  ["serviceType", "a turnaround"],
  ["pages", "the number of pages"],
];

export default function Quote() {
  const token = useSelector((state) => state.auth.token);

  const [form, setForm] = useState({ documentType: "", serviceType: "", pages: "" });
  const [result, setResult] = useState(null);
  const [missing, setMissing] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
    setMissing((m) => m.filter((k) => k !== name));
    setResult(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const pages = Number(form.pages);
    const empty = FIELDS.map(([k]) => k).filter((k) => (k === "pages" ? !(pages >= 1) : !form[k]));
    setMissing(empty);
    if (empty.length) {
      document.getElementById(`quote-calc-${empty[0]}`)?.focus();
      return;
    }

    const blocks = Math.ceil(pages / PAGES_PER_BLOCK);
    const [minDays, maxDays] = DAYS_PER_BLOCK[form.serviceType];
    setResult({
      price: pages * RATE_PER_PAGE[form.serviceType],
      days: `${blocks * minDays}–${blocks * maxDays}`,
    });
  };

  const invalid = (k) => missing.includes(k);
  const fieldProps = (k) => ({
    id: `quote-calc-${k}`,
    name: k,
    value: form[k],
    onChange: handleChange,
    "aria-invalid": invalid(k) || undefined,
    "aria-describedby": invalid(k) ? "quote-calc-error" : undefined,
  });

  return (
    <section id="quote" className="section-royal">
      <div className="container">
        <header className="lp-head">
          <h2 className="lp-head-title">Instant quote estimate</h2>
          <p>Get a quick price estimate for LaTeX typesetting. For an exact price, send us a full quote request.</p>
        </header>

        <div className="card-royal p-4 p-md-5" style={{ maxWidth: 860, margin: "0 auto" }}>
          <form onSubmit={handleSubmit} noValidate>
            <div className="row g-3 align-items-end">
              <div className="col-12 col-sm-6 col-lg-3">
                <label className="form-label-royal" htmlFor="quote-calc-documentType">Document type</label>
                <select className="form-select form-select-royal" {...fieldProps("documentType")}>
                  <option value="">Select type</option>
                  <option>Research Paper</option>
                  <option>Thesis</option>
                  <option>Dissertation</option>
                </select>
              </div>
              <div className="col-12 col-sm-6 col-lg-3">
                <label className="form-label-royal" htmlFor="quote-calc-serviceType">Turnaround</label>
                <select className="form-select form-select-royal" {...fieldProps("serviceType")}>
                  <option value="">Select turnaround</option>
                  {PRIORITY_OPTIONS.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
              <div className="col-12 col-sm-6 col-lg-3">
                <label className="form-label-royal" htmlFor="quote-calc-pages">Number of pages</label>
                <input type="number" min="1" inputMode="numeric" className="form-control form-control-royal" placeholder="e.g. 15" {...fieldProps("pages")} />
              </div>
              <div className="col-12 col-sm-6 col-lg-3">
                <button type="submit" className="btn-gold w-100" style={{ minHeight: 46 }}>
                  <i className="fa-solid fa-calculator" aria-hidden="true"></i>Calculate
                </button>
              </div>
            </div>
            {missing.length > 0 && (
              <p id="quote-calc-error" className="alert-royal-error mt-3 mb-0" role="alert">
                Please choose {FIELDS.filter(([k]) => missing.includes(k)).map(([, label]) => label).join(", ")}.
              </p>
            )}
          </form>

          {/* Live region stays mounted so the estimate is announced when it appears. */}
          <div aria-live="polite">
            {result && (
              <div className="lp-estimate fade-up">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                  <dl>
                    <div><dt>Document</dt><dd>{form.documentType}</dd></div>
                    <div><dt>Turnaround</dt><dd>{getPriorityLabel(form.serviceType)}</dd></div>
                    <div><dt>Estimated price</dt><dd>{formatINR(result.price)}</dd></div>
                    <div><dt>Estimated delivery</dt><dd>{result.days} working days</dd></div>
                  </dl>
                  <Link to={token ? "/dashboard/quote-request" : "/register"} className="btn-gold btn-on-dark">
                    {token ? "Request exact quote" : "Create an account"}
                    <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                  </Link>
                </div>
                <p className="lp-estimate-note">This is a rough estimate. Your quote confirms the exact price and timeline.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
