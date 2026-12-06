import Spinner from "../../components/ui/Spinner";
import { formatINR } from "../../utils/format";
import { isCouponUsable } from "../coupons/couponUtils";

const PAYMENT_STATUS = {
  paid: { label: "Paid in full", className: "tag-success", icon: "fa-circle-check" },
  partially_paid: { label: "Token paid", className: "tag-brand", icon: "fa-circle-half-stroke" },
  unpaid: { label: "Unpaid", className: "tag-danger", icon: "fa-circle-exclamation" },
};

/**
 * Price breakdown, payment status and coupons for one order. Coupon actions
 * are owned by the parent (they refetch the order).
 */
export default function PaymentSummary({
  order,
  coupons,
  onApplyCoupon,
  onRemoveCoupon,
  applyingCode,
  isRemovingCoupon,
  couponError,
  couponSuccess,
}) {
  const priced = order.subtotal != null;
  const payment = PAYMENT_STATUS[order.payment_status] || {
    label: order.payment_status ? order.payment_status.replace(/_/g, " ") : "Unpaid",
    className: "",
    icon: "fa-circle-info",
  };
  const usable = coupons.filter(isCouponUsable);

  return (
    <section className="panel" aria-labelledby="payment-summary-title">
      <div className="panel-head">
        <h2 id="payment-summary-title" className="panel-title">
          <span className="panel-title-icon" aria-hidden="true"><i className="fa-solid fa-receipt"></i></span>
          Payment
        </h2>
        {priced && (
          <span className={`tag ${payment.className}`} style={{ textTransform: "capitalize" }}>
            <i className={`fa-solid ${payment.icon}`} aria-hidden="true"></i>{payment.label}
          </span>
        )}
      </div>

      {!priced ? (
        <div className="panel-body">
          <p className="panel-hint mb-0">
            <i className="fa-solid fa-hourglass-half me-2" aria-hidden="true"></i>
            Your quote is being prepared. The price breakdown will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="panel-body">
            <dl className="kv">
              <div className="kv-row"><dt>Subtotal</dt><dd className="num">{formatINR(order.subtotal)}</dd></div>
              {order.discount_amount > 0 && (
                <div className="kv-row">
                  <dt>Discount</dt>
                  <dd className="num" style={{ color: "#065F46" }}>−{formatINR(order.discount_amount)}</dd>
                </div>
              )}
              <div className="kv-row kv-total"><dt>Total</dt><dd className="num">{formatINR(order.total)}</dd></div>
              {order.token_amount > 0 && (
                <div className="kv-row"><dt>Token (30%)</dt><dd className="num">{formatINR(order.token_amount)}</dd></div>
              )}
              {order.remaining_amount > 0 && (
                <div className="kv-row"><dt>Balance (70%)</dt><dd className="num">{formatINR(order.remaining_amount)}</dd></div>
              )}
            </dl>
          </div>

          {(order.applied_coupon || usable.length > 0 || couponError || couponSuccess) && (
            <div className="panel-foot">
              <h3 className="section-label">Coupon</h3>

              {order.applied_coupon ? (
                <div className="applied-coupon">
                  <span><i className="fa-solid fa-tag me-2" aria-hidden="true"></i>Coupon applied</span>
                  <button type="button" className="btn-text btn-text-danger" onClick={onRemoveCoupon} disabled={isRemovingCoupon}>
                    {isRemovingCoupon ? <Spinner size="sm" /> : "Remove"}
                  </button>
                </div>
              ) : (
                usable.map((c) => (
                  <div key={c.id} className="coupon-option">
                    <div style={{ minWidth: 0 }}>
                      <div className="coupon-option-code">{c.code}</div>
                      <div className="coupon-option-terms">
                        {Number(c.discount)}% off
                        {c.max_discount ? ` · up to ${formatINR(c.max_discount)}` : ""}
                        {c.minimum_order_amount > 0 ? ` · min ${formatINR(c.minimum_order_amount)}` : ""}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-gold btn-compact"
                      disabled={Boolean(applyingCode)}
                      onClick={() => onApplyCoupon(c.code)}
                      aria-label={`Apply coupon ${c.code}`}
                    >
                      {applyingCode === c.code ? <Spinner size="sm" /> : "Apply"}
                    </button>
                  </div>
                ))
              )}

              {couponError && <div className="alert-royal-error mt-2 mb-0" role="alert" style={{ fontSize: "0.82rem" }}>{couponError}</div>}
              {couponSuccess && <div className="alert-royal-success mt-2 mb-0" role="status" style={{ fontSize: "0.82rem" }}>{couponSuccess}</div>}
            </div>
          )}
        </>
      )}
    </section>
  );
}
