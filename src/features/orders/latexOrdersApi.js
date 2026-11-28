import { api } from "../../app/api";

export const latexOrdersApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // GET /orders/latex/by-order/{order_id}/
    getLatexByOrder: builder.query({
      query: (orderId) => `/orders/latex/by-order/${orderId}/`,
      providesTags: (result, error, orderId) => [{ type: "LatexDetails", id: String(orderId) }],
    }),

    // PATCH /orders/latex/{id}/
    updateLatexDetails: builder.mutation({
      query: ({ id, ...patch }) => ({ url: `/orders/latex/${id}/`, method: "PATCH", body: patch }),
      invalidatesTags: ["LatexDetails"],
    }),
  }),
});

export const { useGetLatexByOrderQuery, useUpdateLatexDetailsMutation } = latexOrdersApi;
