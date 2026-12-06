import { useEffect, useRef, useState } from "react";
import { useGetMyCouponsQuery, useValidateCouponMutation } from "./couponsApi";
import Spinner from "../../components/ui/Spinner";
import PageHeader from "../../components/ui/PageHeader";
import { COUPON_STATE_META, getCouponState } from "./couponUtils";
import { formatDate, formatINR, humanize } from "../../utils/format";

function CouponTicket({ coupon, onUse }) {
  const [copyState, setCopyState] = useState("idle"); // idle | copied | failed
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const state = getCouponState(coupon);
  const meta = COUPON_STATE_META[state];
  const usable = state === "active";
  const discount = Number(coupon.discount);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopyState("idle"), 2000);
  };

  return (
    <article className={`ticket${usable ? "" : " is-inactive"}`} aria-label={`Coupon ${coupon.code}, ${discount}% off, ${meta.label}`}>
      <div className="ticket-stub" aria-hidden="true">
        <span className="ticket-off">{discount}%</span>
        <span className="ticket-off-label">Off</span>
      </div>
      <div className="ticket-body">
        <div className="ticket-code-row">
          <span className="ticket-code">{coupon.code}</span>
          {usable && (
            <button
              type="button"
              className={`copy-btn${copyState === "copied" ? " is-copied" : ""}`}
              onClick={handleCopy}
              aria-label={`Copy code ${coupon.code}`}
            >
              <i className={`fa-solid ${copyState === "copied" ? "fa-check" : "fa-copy"}`} aria-hidden="true"></i>
              {copyState === "copied" ? "Copied" : copyState === "failed" ? "Copy failed" : "Copy"}
            </button>
          )}
        </div>

        <ul className="ticket-terms">
          <li>
            <i className="fa-solid fa-indian-rupee-sign" aria-hidden="true"></i>
            {coupon.max_discount ? `Save up to ${formatINR(coupon.max_discount)}` : "No maximum discount"}
          </li>
          {coupon.minimum_order_amount > 0 && (
            <li>
              <i className="fa-solid fa-cart-shopping" aria-hidden="true"></i>
              Orders above {formatINR(coupon.minimum_order_amount)}
            </li>
          )}
          {coupon.valid_to && (
            <li>
              <i className="fa-regular fa-calendar" aria-hidden="true"></i>
              {state === "expired" ? "Expired" : "Valid until"} {formatDate(coupon.valid_to)}
            </li>
          )}
        </ul>

        <div className="ticket-foot">
          <span className={`tag ${meta.className}`}>
            <i className={`fa-solid ${meta.icon}`} aria-hidden="true"></i>{meta.label}
          </span>
          {coupon.coupon_type && <span className="tag" style={{ textTransform: "capitalize" }}>{humanize(coupon.coupon_type)}</span>}
          {usable && (
            <button type="button" className="btn-text ms-auto" onClick={() => onUse(coupon.code)}>
              Check savings<span className="visually-hidden"> with {coupon.code}</span>
            </button>
          )}
        </div>
        <span className="visually-hidden" aria-live="polite">
          {copyState === "copied" ? `${coupon.code} copied to clipboard` : copyState === "failed" ? "Couldn't copy the code" : ""}
        </span>
      </div>
    </article>
  );
}

function CouponChecker({ codeInputRef, form, setForm }) {
  const [validateCoupon, { isLoading }] = useValidateCouponMutation();
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setResult(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResult(null);
    setError("");
    if (!form.code.trim() || !form.order_amount) {
      setError("Enter a coupon code and an order amount.");
      return;
    }
    try {
      const res = await validateCoupon({
        code: form.code.trim().toUpperCase(),
        order_amount: Number(form.order_amount),
      }).unwrap();
      setResult(res);
    } catch (err) {
      setError(err?.data?.detail || err?.data?.message || "This code is invalid or has expired.");
    }
  };

  return (
    <section className="panel" aria-labelledby="coupon-checker-title">
      <div className="panel-head">
        <h2 id="coupon-checker-title" className="panel-title">
          <span className="panel-title-icon" aria-hidden="true"><i className="fa-solid fa-calculator"></i></span>
          Check your savings
        </h2>
      </div>
      <form className="panel-body" onSubmit={handleSubmit} noValidate>
        <p className="panel-hint mb-3">See what a coupon takes off before you apply it to an order.</p>
        <div className="mb-3">
          <label className="form-label-royal" htmlFor="coupon-code">Coupon code</label>
          <input
            id="coupon-code"
            ref={codeInputRef}
            type="text"
            className="form-control form-control-royal"
            placeholder="e.g. REF-ABCD1234"
            autoComplete="off"
            value={form.code}
            onChange={update("code")}
            style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.05em", textTransform: "uppercase" }}
          />
        </div>
        <div className="mb-3">
          <label className="form-label-royal" htmlFor="coupon-order-amount">Order amount (₹)</label>
          <input
            id="coupon-order-amount"
            type="number"
            inputMode="decimal"
            className="form-control form-control-royal"
            placeholder="e.g. 5000"
            min="1"
            value={form.order_amount}
            onChange={update("order_amount")}
          />
        </div>

        {error && (
          <div className="alert-royal-error mb-3" role="alert">
            <i className="fa-solid fa-circle-xmark me-2" aria-hidden="true"></i>{error}
          </div>
        )}

        <button type="submit" className="btn-gold w-100" disabled={isLoading}>
          {isLoading ? <><Spinner size="sm" />Checking…</> : "Check coupon"}
        </button>

        <div aria-live="polite">
          {result && (
            <div className="result-card">
              <div className="result-card-title">
                <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                {result.coupon} is valid
              </div>
              <dl className="kv">
                <div className="kv-row"><dt>Order amount</dt><dd className="num">{formatINR(form.order_amount)}</dd></div>
                <div className="kv-row"><dt>Discount</dt><dd className="num">−{formatINR(result.discount)}</dd></div>
                <div className="kv-row"><dt>You pay</dt><dd className="num">{formatINR(result.final_price)}</dd></div>
              </dl>
            </div>
          )}
        </div>
      </form>
    </section>
  );
}

export default function MyCoupons() {
  const { data: coupons = [], isLoading, isError, refetch } = useGetMyCouponsQuery();
  const [form, setForm] = useState({ code: "", order_amount: "" });
  const codeInputRef = useRef(null);

  const order = { active: 0, upcoming: 1, expired: 2, inactive: 3 };
  const sorted = [...coupons].sort((a, b) => order[getCouponState(a)] - order[getCouponState(b)]);
  const activeCount = coupons.filter((c) => getCouponState(c) === "active").length;

  const prefillCode = (code) => {
    setForm((f) => ({ ...f, code }));
    codeInputRef.current?.focus();
  };

  return (
    <div className="page-shell">
      <div className="container">
        <PageHeader
          title="My Coupons"
          subtitle={
            !isLoading && !isError && coupons.length > 0
              ? `${activeCount} active coupon${activeCount !== 1 ? "s" : ""} ready to use.`
              : "Discounts you've earned through referrals and promotions."
          }
        />

        <div className="acct-grid">
          <div className="acct-stack">
            {isLoading && (
              <div className="coupon-grid" role="status" aria-label="Loading coupons">
                {[0, 1].map((i) => (
                  <span key={i} className="skel" style={{ height: 140, borderRadius: 14 }} aria-hidden="true" />
                ))}
              </div>
            )}

            {isError && (
              <div className="panel empty-state" role="alert">
                <div className="empty-state-icon" style={{ background: "var(--color-error-bg)", color: "#B91C1C" }} aria-hidden="true">
                  <i className="fa-solid fa-triangle-exclamation"></i>
                </div>
                <h2>Couldn&apos;t load your coupons</h2>
                <p>Check your connection and try again.</p>
                <button type="button" className="btn-outline-gold btn-compact" onClick={refetch}>
                  <i className="fa-solid fa-rotate-right" aria-hidden="true"></i>Retry
                </button>
              </div>
            )}

            {!isLoading && !isError && coupons.length === 0 && (
              <div className="panel empty-state">
                <div className="empty-state-icon" aria-hidden="true"><i className="fa-solid fa-ticket-simple"></i></div>
                <h2>No coupons yet</h2>
                <p>Refer a friend or watch for promotions. Coupons you earn will appear here.</p>
              </div>
            )}

            {!isLoading && !isError && coupons.length > 0 && (
              <div className="coupon-grid">
                {sorted.map((coupon, idx) => (
                  <CouponTicket key={coupon.id ?? idx} coupon={coupon} onUse={prefillCode} />
                ))}
              </div>
            )}
          </div>

          <aside className="acct-stack acct-sticky" aria-label="Coupon tools">
            <CouponChecker codeInputRef={codeInputRef} form={form} setForm={setForm} />
            <section className="panel" aria-labelledby="coupon-howto-title">
              <div className="panel-head">
                <h2 id="coupon-howto-title" className="panel-title">
                  <span className="panel-title-icon" aria-hidden="true"><i className="fa-solid fa-circle-question"></i></span>
                  How to use a coupon
                </h2>
              </div>
              <div className="panel-body">
                <ol className="steps-list">
                  <li>Open an order<span>Coupons apply once the order has been quoted.</span></li>
                  <li>Find the payment summary<span>Available coupons are listed there.</span></li>
                  <li>Click Apply<span>The discount is taken off the order total.</span></li>
                </ol>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
