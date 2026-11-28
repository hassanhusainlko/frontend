import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useGetOrderQuery } from "../orders/ordersApi";
import { PAYMENT_STEPS } from "./paymentSteps";

const POLL_MS = 3000;
const GIVE_UP_MS = 60000;

/**
 * Cashfree redirects here after checkout (backend sets
 * order_meta.return_url = <site>/dashboard/payment/return?order_id=<id>&type=<token|final>).
 *
 * The redirect itself proves nothing — the payment only counts once the
 * backend has verified it via the signed webhook — so we poll the order until
 * its payment_status changes, then show the result.
 */
export default function PaymentReturn() {
  const [params] = useSearchParams();
  const orderId = params.get("order_id");
  const step = PAYMENT_STEPS[params.get("type") === "final" ? "final" : "token"];

  const [timedOut, setTimedOut] = useState(false);
  const [settled, setSettled] = useState(false);

  const { data: order, isError } = useGetOrderQuery(orderId, {
    skip: !orderId,
    pollingInterval: settled || timedOut ? 0 : POLL_MS,
  });

  useEffect(() => {
    if (order && step.isSettled(order)) setSettled(true);
  }, [order, step]);

  useEffect(() => {
    const t = setTimeout(() => setTimedOut(true), GIVE_UP_MS);
    return () => clearTimeout(t);
  }, []);

  let icon = "fa-hourglass-half";
  let title = "Confirming your payment…";
  let message = "This usually takes a few seconds. Please don't close this page.";
  let tone = "";

  if (!orderId || isError) {
    icon = "fa-circle-question";
    title = "We couldn't find that order";
    message = "Check your orders list — if you were charged, the payment will show there shortly.";
  } else if (settled) {
    icon = "fa-circle-check";
    title = "Payment received";
    message = `Thank you! Your ${step.label.toLowerCase()} for order #${orderId} is confirmed.`;
    tone = "auth-status-success";
  } else if (timedOut) {
    icon = "fa-clock";
    title = "Still processing";
    message =
      "We haven't received confirmation from the payment gateway yet. If you completed the payment, it will update on your order page shortly — there's no need to pay again.";
  }

  const busy = orderId && !isError && !settled && !timedOut;

  return (
    <div className="auth-page payment-page">
      <div className="auth-card text-center" style={{ maxWidth: 480 }} aria-live="polite">
        <div className="payment-icon">
          <i className={`fa-solid ${icon}`} style={{ color: "#FFFFFF", fontSize: "1.9rem" }} aria-hidden="true"></i>
        </div>
        <h1 className={`auth-status-title mb-2 ${tone}`}>{title}</h1>
        <p className="text-royal-muted mb-4">{message}</p>
        {busy && <div className="spinner-royal mx-auto mb-3" role="status" aria-label="Checking payment status"></div>}
        {!busy && (
          <Link
            to={orderId && !isError ? `/dashboard/orders/${orderId}` : "/dashboard/orders"}
            className="btn-gold text-decoration-none"
          >
            {orderId && !isError ? "View Order" : "My Orders"}
          </Link>
        )}
      </div>
    </div>
  );
}
