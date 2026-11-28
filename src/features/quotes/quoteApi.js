import { api } from "../../app/api";

export const quoteApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Step 1 — POST /quotes/request-quote/
    requestQuote: builder.mutation({
      query: (payload) => ({
        url: "/quotes/request-quote/",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Quotes"],
    }),

    // Step 2 — POST /quotes/{id}/upload-file/ (multipart)
    uploadQuoteFile: builder.mutation({
      query: ({ quoteId, file }) => {
        const formData = new FormData();
        formData.append("file", file);
        return { url: `/quotes/${quoteId}/upload-file/`, method: "POST", body: formData };
      },
    }),

    // Step 3 — POST /quotes/{id}/accept/ → { order_id }
    acceptQuote: builder.mutation({
      query: (quoteId) => ({ url: `/quotes/${quoteId}/accept/`, method: "POST" }),
      invalidatesTags: ["Quotes", { type: "Orders", id: "LIST" }],
    }),
  }),
});

export const {
  useRequestQuoteMutation,
  useUploadQuoteFileMutation,
  useAcceptQuoteMutation,
} = quoteApi;
