import { load } from "@cashfreepayments/cashfree-js";
import { CASHFREE_MODE } from "../config/env";

let cashfreeInstance = null;

/**
 * Initialize the Cashfree SDK.
 * Mode is driven by VITE_CASHFREE_MODE ("sandbox" | "production").
 * Production builds fail if it is not set (see vite.config.js).
 */
export async function initCashfree() {
  cashfreeInstance = await load({ mode: CASHFREE_MODE });
  return cashfreeInstance;
}

/**
 * Open Cashfree checkout UI with the given payment session ID.
 * Initializes SDK if not already initialized.
 */
export async function launchCheckout(paymentSessionId) {
  if (!cashfreeInstance) {
    await initCashfree();
  }
  return cashfreeInstance.checkout({
    paymentSessionId,
    redirectTarget: "_self",
  });
}
