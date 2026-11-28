// Single source of truth for runtime config. Values are injected at build time
// by Vite; vite.config.js fails production builds if required ones are missing.
const stripTrailingSlash = (url) => (url ? url.replace(/\/+$/, "") : url);

export const API_URL = stripTrailingSlash(
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000" : "")
);

export const CASHFREE_MODE =
  import.meta.env.VITE_CASHFREE_MODE || (import.meta.env.DEV ? "sandbox" : "production");
