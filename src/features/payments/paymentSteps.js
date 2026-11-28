// Which order status each payment belongs to, mirroring the backend flow:
// awaiting_token_payment → (webhook) confirmed / partially_paid
// awaiting_final_payment → (webhook) delivered / paid
export const PAYMENT_STEPS = {
  token: {
    label: "Token Payment",
    status: "awaiting_token_payment",
    amountField: "token_amount",
    isSettled: (order) => order.payment_status === "partially_paid" || order.payment_status === "paid",
  },
  final: {
    label: "Final Payment",
    status: "awaiting_final_payment",
    amountField: "remaining_amount",
    isSettled: (order) => order.payment_status === "paid",
  },
};
