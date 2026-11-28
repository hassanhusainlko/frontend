import { api } from "../../app/api";

export const paymentsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // POST /payments/create/{order_id}/  body: { payment_type: "token" | "final" }
    // → { payment_session_id, order_id }
    createPayment: builder.mutation({
      query: ({ orderId, payment_type }) => ({
        url: `/payments/create/${orderId}/`,
        method: "POST",
        body: { payment_type },
      }),
    }),
  }),
});

export const { useCreatePaymentMutation } = paymentsApi;
