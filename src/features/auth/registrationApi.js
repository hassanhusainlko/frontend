import { api } from "../../app/api";

export const registrationApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // POST /auth/users/ (Djoser) — sends an activation email
    register: builder.mutation({
      query: (registrationData) => ({
        url: "/auth/users/",
        method: "POST",
        body: registrationData,
      }),
    }),
  }),
});

export const { useRegisterMutation } = registrationApi;
