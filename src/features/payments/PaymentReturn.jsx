import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useGetOrderQuery } from "../orders/ordersApi";
import { useVerifyPaymentMutation } from "./paymentsApi";
import { PAYMENT_STEPS } from "./paymentSteps";

const POLL_MS = 3000;
const GIVE_UP_MS = 60000;
const CONFIRMED = new Set(["success", "already_processed"]);

/**
 * Cashfree redirects here after checkout. The backend sets
 * order_meta.return_url = <site>/dashboard/payment/return
 *   ?order_id=<our order id>&type=<token|final>&cf_order_id=<Cashfree order id>
 *
 * The redirect itself proves nothing, so we ask the backend to verify the
 * payment with Cashfree (POST /payments/verify/<cf_order_id>/) every few
 * seconds until it is confirmed. The order is polled too, so a payment the
 * webhook confirmed first is picked up as well.
 */
export default function PaymentReturn() {
  const [params] = useSearchParams();
  const orderId = params.get("order_id");
  const cfOrderId = params.get("cf_order_id");
  const step = PAYMENT_STEPS[params.get("type") === "final" ? "final" : "token"];

  const [timedOut, setTimedOut] = useState(false);
  const [settled, setSettled] = useState(false);
  const [failed, setFailed] = useState(false);
  const [transactionId, setTransactionId] = useState(null);

  const [verifyPayment] = useVerifyPaymentMutation();
  const verifying = useRef(false);

  const stopped = settled || timedOut || failed;

  const { data: order, isError } = useGetOrderQuery(orderId, {
    skip: !orderId,
    pollingInterval: stopped ? 0 : POLL_MS,
  });

  useEffect(() => {
    if (order && step.isSettled(order)) setSettled(true);
  }, [order, step]);

  // Ask the backend to check with Cashfree now, then again every POLL_MS
  // (UPI and netbanking can take a few seconds to move from PENDING to SUCCESS).
  useEffect(() => {
    if (!cfOrderId || stopped) return undefined;

    const check = async () => {
      if (verifying.current) return;
      verifying.current = true;
      try {
        const res = await verifyPayment(cfOrderId).unwrap();
        if (CONFIRMED.has(res.result)) {
          setTransactionId(res.transaction_id);
          setSettled(true);
        } else if (res.result === "amount_mismatch") {
          setFailed(true);
        }
        // "not_paid": keep checking until GIVE_UP_MS.
      } catch {
        // Network/gateway hiccup: try again on the next tick.
      } finally {
        verifying.current = false;
      }
    };

    check();
    const id = setInterval(check, POLL_MS);
    return () => clearInterval(id);
  }, [cfOrderId, stopped, verifyPayment]);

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
    if (transactionId) message += ` Transaction ID: ${transactionId}.`;
    tone = "auth-status-success";
  } else if (failed) {
    icon = "fa-circle-xmark";
    title = "Payment could not be confirmed";
    message =
      "The amount received didn't match this order. Please contact support with your order number — don't pay again.";
    tone = "auth-status-error";
  } else if (timedOut) {
    icon = "fa-clock";
    title = "Still processing";
    message =
      "We haven't received confirmation from the payment gateway yet. If you completed the payment, it will update on your order page shortly — there's no need to pay again.";
  }

  const busy = orderId && !isError && !stopped;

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
