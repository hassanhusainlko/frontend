import { api } from "../../app/api";

// Route params arrive as strings, mutations often pass numbers — normalise
// tag ids so invalidation always matches.
const orderTag = (id) => ({ type: "Orders", id: String(id) });
const historyTag = (id) => ({ type: "OrderHistory", id: String(id) });

/** A status change refreshes the order, its history, and the list. */
const statusChanged = (orderId) => [
  orderTag(orderId),
  historyTag(orderId),
  { type: "Orders", id: "LIST" },
];

export const ordersApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // GET /orders/orders/
    getOrders: builder.query({
      query: () => "/orders/orders/",
      providesTags: (result) =>
        Array.isArray(result)
          ? [{ type: "Orders", id: "LIST" }, ...result.map((o) => orderTag(o.id))]
          : [{ type: "Orders", id: "LIST" }],
    }),

    // GET /orders/orders/{id}/
    getOrder: builder.query({
      query: (id) => `/orders/orders/${id}/`,
      providesTags: (result, error, id) => [orderTag(id)],
    }),

    // POST /orders/orders/create-with-details/ → { order_id, service_category, status }
    createOrderWithDetails: builder.mutation({
      query: (body) => ({ url: "/orders/orders/create-with-details/", method: "POST", body }),
      invalidatesTags: [{ type: "Orders", id: "LIST" }],
    }),

    // POST /orders/orders/{id}/request-revision/
    requestRevision: builder.mutation({
      query: ({ orderId, message }) => ({
        url: `/orders/orders/${orderId}/request-revision/`,
        method: "POST",
        body: { message },
      }),
      invalidatesTags: (result, error, { orderId }) => statusChanged(orderId),
    }),

    // POST /orders/orders/{id}/approve-preview/
    approvePreview: builder.mutation({
      query: (orderId) => ({ url: `/orders/orders/${orderId}/approve-preview/`, method: "POST" }),
      invalidatesTags: (result, error, orderId) => statusChanged(orderId),
    }),

    // POST /orders/orders/{id}/apply-coupon/
    applyCoupon: builder.mutation({
      query: ({ orderId, code }) => ({
        url: `/orders/orders/${orderId}/apply-coupon/`,
        method: "POST",
        body: { code },
      }),
      invalidatesTags: (result, error, { orderId }) => [orderTag(orderId), "Coupons"],
    }),

    // POST /orders/orders/{id}/remove-coupon/
    removeCoupon: builder.mutation({
      query: (orderId) => ({ url: `/orders/orders/${orderId}/remove-coupon/`, method: "POST" }),
      invalidatesTags: (result, error, orderId) => [orderTag(orderId), "Coupons"],
    }),

    // PATCH /orders/orders/{id}/
    updateOrderDetails: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/orders/orders/${id}/`, method: "PATCH", body }),
      invalidatesTags: (result, error, { id }) => [orderTag(id), { type: "Orders", id: "LIST" }],
    }),

    // GET /orders/orders/{id}/status-history/
    getStatusHistory: builder.query({
      query: (orderId) => `/orders/orders/${orderId}/status-history/`,
      providesTags: (result, error, orderId) => [historyTag(orderId)],
    }),
  }),
});

/** Call after uploading files outside RTK Query (XHR) so the order refetches. */
export const invalidateOrder = (orderId) => api.util.invalidateTags([orderTag(orderId)]);

export const {
  useGetOrdersQuery,
  useGetOrderQuery,
  useCreateOrderWithDetailsMutation,
  useRequestRevisionMutation,
  useApplyCouponMutation,
  useRemoveCouponMutation,
  useApprovePreviewMutation,
  useGetStatusHistoryQuery,
  useUpdateOrderDetailsMutation,
} = ordersApi;
