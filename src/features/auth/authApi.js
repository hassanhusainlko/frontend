import { api } from "../../app/api";
import { loggedOut, setCredentials } from "./authSlice";

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // POST /auth/jwt/create/ → { access } + HttpOnly refresh cookie
    login: builder.mutation({
      query: (credentials) => ({
        url: "/auth/jwt/create/",
        method: "POST",
        body: credentials,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials({ user: null, token: data.access }));
        } catch {
          // the calling component shows the error
        }
      },
    }),

    // POST /auth/jwt/blacklist/ — blacklists the refresh cookie and clears it
    logout: builder.mutation({
      query: () => ({ url: "/auth/jwt/blacklist/", method: "POST" }),
    }),

    activateAccount: builder.mutation({
      query: ({ uid, token }) => ({
        url: "/auth/users/activation/",
        method: "POST",
        body: { uid, token },
      }),
    }),

    resetPassword: builder.mutation({
      query: ({ email }) => ({
        url: "/auth/users/reset_password/",
        method: "POST",
        body: { email },
      }),
    }),

    resetPasswordConfirm: builder.mutation({
      query: ({ uid, token, new_password, re_new_password }) => ({
        url: "/auth/users/reset_password_confirm/",
        method: "POST",
        body: { uid, token, new_password, re_new_password },
      }),
    }),

    getMe: builder.query({
      query: () => "/auth/users/me/",
      providesTags: ["User"],
    }),
  }),
});

/**
 * Ends the session: asks the server to revoke the refresh token (best effort),
 * then clears local auth state. The store's listener wipes all cached API data.
 */
export const logoutUser = () => async (dispatch) => {
  try {
    await dispatch(authApi.endpoints.logout.initiate()).unwrap();
  } catch {
    // Offline or already expired — still log out locally.
  }
  dispatch(loggedOut());
};

export const {
  useLoginMutation,
  useLogoutMutation,
  useActivateAccountMutation,
  useResetPasswordMutation,
  useResetPasswordConfirmMutation,
  useGetMeQuery,
} = authApi;
