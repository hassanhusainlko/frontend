import { api } from "../../app/api";

export const dataAnalysisApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // GET /orders/data-analysis/by-order/{order_id}/
    getDataAnalysisByOrder: builder.query({
      query: (orderId) => `/orders/data-analysis/by-order/${orderId}/`,
      providesTags: (result, error, orderId) => [
        { type: "DataAnalysisDetails", id: String(orderId) },
      ],
    }),

    // PATCH /orders/data-analysis/{id}/
    updateDataAnalysisDetails: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `/orders/data-analysis/${id}/`,
        method: "PATCH",
        body: patch,
      }),
      invalidatesTags: ["DataAnalysisDetails"],
    }),
  }),
});

export const { useGetDataAnalysisByOrderQuery, useUpdateDataAnalysisDetailsMutation } =
  dataAnalysisApi;
