import { api } from "../../app/api";

export const paymentsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // POST /payments/create/{order_id}/  body: { payment_type: "token" | "final" }
    // → { payment_session_id, order_id, gateway_order_id }
    createPayment: builder.mutation({
      query: ({ orderId, payment_type }) => ({
        url: `/payments/create/${orderId}/`,
        method: "POST",
        body: { payment_type },
      }),
    }),

    // POST /payments/verify/{gateway_order_id}/
    // Asks the backend to check the payment with Cashfree right away instead of
    // waiting for the webhook. Safe to call repeatedly.
    // → { result: "success" | "already_processed" | "not_paid" | "amount_mismatch",
    //     transaction_id, order_id, order_status, order_payment_status, gateway_status? }
    verifyPayment: builder.mutation({
      query: (gatewayOrderId) => ({
        url: `/payments/verify/${encodeURIComponent(gatewayOrderId)}/`,
        method: "POST",
      }),
      // A confirmed payment changes the order, so refresh it and the list.
      invalidatesTags: (result) =>
        result?.result === "success"
          ? [
              { type: "Orders", id: String(result.order_id) },
              { type: "Orders", id: "LIST" },
            ]
          : [],
    }),
  }),
});

export const { useCreatePaymentMutation, useVerifyPaymentMutation } = paymentsApi;
