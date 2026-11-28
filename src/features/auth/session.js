import { API_URL } from "../../config/env";

export const TOKEN_STORAGE_KEY = "access_token";

/** Reads the persisted access token. Storage can throw (privacy modes) — treat as logged out. */
export function readStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function writeStoredToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore — the in-memory session still works for this tab
  }
}

/** Decodes a JWT payload without verifying it (verification is the server's job). */
export function decodeJwt(token) {
  try {
    const payload = token.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/** True when the token is missing, malformed, or expires within `skewSeconds`. */
export function isTokenExpired(token, skewSeconds = 30) {
  const exp = decodeJwt(token)?.exp;
  if (typeof exp !== "number") return true;
  return exp * 1000 <= Date.now() + skewSeconds * 1000;
}

/**
 * Exchanges the HttpOnly refresh cookie (set by /auth/jwt/create/) for a new
 * access token. Resolves to the token, or null if the session can't be renewed.
 */
export async function requestNewAccessToken() {
  try {
    const res = await fetch(`${API_URL}/auth/jwt/refresh/`, {
      method: "POST",
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data?.access === "string" ? data.access : null;
  } catch {
    return null;
  }
}
