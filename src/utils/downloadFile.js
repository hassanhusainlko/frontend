import { API_URL } from "../config/env";
import { refreshSession } from "../app/api";

const EXTENSIONS = {
  "application/pdf": ".pdf",
  "application/zip": ".zip",
  "application/x-zip-compressed": ".zip",
  "application/msword": ".doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "application/vnd.ms-excel": ".xls",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
  "text/csv": ".csv",
  "text/plain": ".txt",
  "application/x-tex": ".tex",
  "text/x-tex": ".tex",
  "image/png": ".png",
  "image/jpeg": ".jpg",
};

/** Filename from Content-Disposition (only readable if the API exposes that header via CORS). */
function filenameFromHeaders(headers) {
  const cd = headers.get("Content-Disposition");
  if (!cd) return null;
  const star = /filename\*=UTF-8''([^;]+)/i.exec(cd);
  if (star) return decodeURIComponent(star[1]);
  const plain = /filename="?([^";]+)"?/i.exec(cd);
  return plain ? plain[1] : null;
}

/**
 * The backend builds download_url with request.build_absolute_uri(), which can
 * come back as http:// behind a proxy. Always call our configured API origin.
 */
function toApiUrl(url) {
  try {
    const { pathname, search } = new URL(url, API_URL);
    return `${API_URL}${pathname}${search}`;
  } catch {
    return url;
  }
}

async function errorMessage(res) {
  try {
    const body = await res.json();
    if (body?.detail) return body.detail;
  } catch {
    // not JSON
  }
  return `Download failed (HTTP ${res.status}).`;
}

/**
 * Downloads a protected file with the user's access token (renewing it once on
 * 401) and hands it to the browser as a file save.
 *
 * @param {{ getState: Function, dispatch: Function }} store Redux store
 * @param {string} url          the file's download_url from the API
 * @param {string} fallbackName name to use when the server's filename isn't readable
 * @returns {Promise<string>} the filename used
 */
export async function downloadProtectedFile(store, url, fallbackName) {
  const target = toApiUrl(url);
  const request = (token) =>
    fetch(target, {
      credentials: "include",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

  let res = await request(store.getState().auth.token);
  if (res.status === 401) {
    const fresh = await refreshSession(store.dispatch);
    if (!fresh) throw new Error("Your session has expired. Please sign in again.");
    res = await request(fresh);
  }
  if (!res.ok) throw new Error(await errorMessage(res));

  const blob = await res.blob();
  const type = (res.headers.get("Content-Type") || blob.type || "").split(";")[0].trim();
  const name = filenameFromHeaders(res.headers) || `${fallbackName}${EXTENSIONS[type] || ""}`;

  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Give the browser time to start the download before releasing the blob.
  setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
  return name;
}
