import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useCreatePaymentMutation } from "./paymentsApi";
import { useGetOrderQuery } from "../orders/ordersApi";
import { launchCheckout } from "../../services/paymentService";
import { PAYMENT_STEPS } from "./paymentSteps";

const apiError = (err) =>
  err?.data?.detail ||
  err?.data?.error ||
  err?.data?.message ||
  (typeof err?.error === "string" ? err.error : null) ||
  "Failed to initiate payment. Please try again.";

function StatusIcon({ failed }) {
  return (
    <div className="payment-icon">
      <i
        className={`fa-solid ${failed ? "fa-circle-xmark" : "fa-credit-card"}`}
        style={{ color: "#FFFFFF", fontSize: failed ? "2rem" : "1.75rem" }}
        aria-hidden="true"
      ></i>
    </div>
  );
}

export default function PaymentPage() {
  const { orderId } = useParams();
  const [searchParams] = useSearchParams();
  const requestedType = searchParams.get("type") === "final" ? "final" : "token";
  const step = PAYMENT_STEPS[requestedType];

  const { data: order, isLoading: orderLoading, isError: orderError } = useGetOrderQuery(orderId);
  const [createPayment] = useCreatePaymentMutation();
  const [phase, setPhase] = useState("loading"); // loading | redirecting | error
  const [errorMsg, setErrorMsg] = useState("");
  const [attempt, setAttempt] = useState(0);

  // StrictMode runs effects twice in development; this makes sure each attempt
  // creates exactly one Cashfree session.
  const startedAttempt = useRef(null);

  // The order must currently be waiting for this kind of payment — guards
  // against a hand-edited ?type= or a stale link.
  const isPayable = Boolean(order && order.status === step.status);

  useEffect(() => {
    if (!isPayable || startedAttempt.current === attempt) return;
    startedAttempt.current = attempt;

    (async () => {
      try {
        const result = await createPayment({ orderId, payment_type: requestedType }).unwrap();
        if (!result?.payment_session_id) throw new Error("The payment gateway didn't return a session.");
        setPhase("redirecting");
        await launchCheckout(result.payment_session_id); // navigates away to Cashfree
      } catch (err) {
        setPhase("error");
        setErrorMsg(err instanceof Error ? err.message : apiError(err));
      }
    })();
  }, [isPayable, attempt, orderId, requestedType, createPayment]);

  const retry = () => {
    setErrorMsg("");
    setPhase("loading");
    setAttempt((n) => n + 1);
  };

  const amount = order?.[step.amountField];
  const title = amount != null ? `${step.label} — ₹${amount}` : step.label;

  let body;
  if (orderLoading) {
    body = (
      <>
        <StatusIcon />
        <h1 className="section-heading-gold auth-status-title mb-3">{step.label}</h1>
        <div className="spinner-royal mx-auto" role="status" aria-label="Loading order"></div>
      </>
    );
  } else if (orderError || !order) {
    body = (
      <>
        <StatusIcon failed />
        <h1 className="auth-status-title auth-status-error mb-2">Order not found</h1>
        <p className="text-royal-muted mb-4">
          We couldn&apos;t load this order. It may not exist or you may not have access.
        </p>
        <Link to="/dashboard/orders" className="btn-gold text-decoration-none">My Orders</Link>
      </>
    );
  } else if (!isPayable) {
    body = (
      <>
        <StatusIcon failed />
        <h1 className="auth-status-title mb-2">Payment not available</h1>
        <p className="text-royal-muted mb-4">
          {order.payment_status === "paid"
            ? "This order is already fully paid."
            : `A ${step.label.toLowerCase()} isn't due for this order right now.`}
        </p>
        <Link to={`/dashboard/orders/${orderId}`} className="btn-gold text-decoration-none">
          Back to Order
        </Link>
      </>
    );
  } else if (phase === "error") {
    body = (
      <>
        <StatusIcon failed />
        <h1 className="auth-status-title auth-status-error mb-2">Payment couldn&apos;t start</h1>
        <p className="text-royal-muted mb-4" role="alert">{errorMsg}</p>
        <div className="d-flex gap-3 justify-content-center flex-wrap">
          <button type="button" className="btn-gold" onClick={retry}>
            <i className="fa-solid fa-rotate-right me-2" aria-hidden="true"></i>Try Again
          </button>
          <Link to={`/dashboard/orders/${orderId}`} className="btn-outline-gold text-decoration-none">
            Back to Order
          </Link>
        </div>
      </>
    );
  } else {
    body = (
      <>
        <StatusIcon />
        <h1 className="section-heading-gold auth-status-title mb-2">{title}</h1>
        <p className="text-royal-muted mb-4">
          Order #{orderId} —{" "}
          {phase === "redirecting" ? "Opening secure checkout…" : "Preparing secure checkout…"}
        </p>
        <div className="spinner-royal mx-auto mb-3" role="status" aria-label="Loading"></div>
        <p className="text-royal-muted" style={{ fontSize: "0.85rem" }}>
          You will be redirected to our payment partner, Cashfree.
        </p>
      </>
    );
  }

  return (
    <div className="auth-page payment-page">
      <div className="auth-card text-center" style={{ maxWidth: 460 }}>
        {body}
      </div>
    </div>
  );
}
