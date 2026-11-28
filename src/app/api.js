import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { API_URL } from "../config/env";
import { loggedOut, tokenRefreshed } from "../features/auth/authSlice";
import { requestNewAccessToken } from "../features/auth/session";

/**
 * Endpoints that must never carry an Authorization header. DRF's
 * JWTAuthentication rejects a stale Bearer token with 401 even on AllowAny
 * views, which would break login/activation/reset for anyone whose old token
 * has expired. Logout authenticates via the refresh cookie instead.
 */
const ANONYMOUS_ENDPOINTS = new Set([
  "login",
  "logout",
  "register",
  "activateAccount",
  "resetPassword",
  "resetPasswordConfirm",
]);

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  credentials: "include", // send/receive the HttpOnly refresh cookie cross-origin
  prepareHeaders: (headers, { getState, endpoint }) => {
    const token = getState().auth.token;
    if (token && !ANONYMOUS_ENDPOINTS.has(endpoint)) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

let refreshInFlight = null;

/**
 * Renews the access token once, even if many requests 401 at the same time.
 * Resolves to the new token, or null after logging the user out.
 */
export function refreshSession(dispatch) {
  if (!refreshInFlight) {
    refreshInFlight = requestNewAccessToken()
      .then((access) => {
        dispatch(access ? tokenRefreshed(access) : loggedOut());
        return access;
      })
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

export const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  const unauthorized = result.error?.status === 401;
  const hadToken = Boolean(api.getState().auth.token);
  if (unauthorized && hadToken && !ANONYMOUS_ENDPOINTS.has(api.endpoint)) {
    const access = await refreshSession(api.dispatch);
    if (access) {
      result = await rawBaseQuery(args, api, extraOptions);
    }
  }
  return result;
};

/**
 * The single RTK Query API. Feature files add endpoints with
 * `api.injectEndpoints(...)`, so tags invalidate across features.
 */
export const api = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "User",
    "Profile",
    "Orders",
    "OrderHistory",
    "LatexDetails",
    "DataAnalysisDetails",
    "Coupons",
    "Quotes",
  ],
  endpoints: () => ({}),
});
