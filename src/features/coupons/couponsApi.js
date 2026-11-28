import { api } from "../../app/api";

export const couponsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // POST /coupons/validate/
    validateCoupon: builder.mutation({
      query: ({ code, order_amount }) => ({
        url: "/coupons/validate/",
        method: "POST",
        body: { code, order_amount },
      }),
    }),

    // GET /coupons/my-coupons/
    getMyCoupons: builder.query({
      query: () => "/coupons/my-coupons/",
      providesTags: ["Coupons"],
    }),
  }),
});

export const { useValidateCouponMutation, useGetMyCouponsQuery } = couponsApi;
