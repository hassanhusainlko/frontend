import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { API_URL } from "../config/env";
import App from "./App";
import { fakeJwt, jsonResponse, renderWithProviders, urlOf } from "../test/utils";

const ORDER = {
  id: 5,
  status: "awaiting_token_payment",
  payment_status: "unpaid",
  service_category: "latex",
  priority: "urgent",
  subtotal: "1000.00",
  total: "1000.00",
  token_amount: "300.00",
  remaining_amount: "700.00",
  created_at: "2026-11-01T10:00:00Z",
  updated_at: "2026-11-02T10:00:00Z",
  // Matches the backend's OrderFileSerializer: no raw `file` URL, only a
  // protected download_url (null while locked).
  files: [
    {
      id: 1,
      file_type: "client_main_file",
      version: 1,
      uploaded_at: "2026-11-01T10:00:00Z",
      download_url: "http://hassan91.pythonanywhere.com/orders/orders/5/download-file/1/",
      is_locked: false,
    },
    { id: 2, file_type: "final", version: 1, download_url: null, is_locked: true },
  ],
};

// Minimal fake backend for every endpoint the pages call.
function fakeApi(input) {
  const url = new URL(urlOf(input));
  const p = url.pathname;
  if (p === "/auth/users/me/") return jsonResponse(200, { email: "user@example.com", first_name: "Asha" });
  if (p === "/profile/me/") return jsonResponse(404, { detail: "Not found." });
  if (p === "/coupons/my-coupons/") return jsonResponse(200, []);
  if (p === "/orders/orders/") return jsonResponse(200, [ORDER]);
  if (p === "/orders/orders/5/") return jsonResponse(200, ORDER);
  if (p === "/orders/orders/5/status-history/") return jsonResponse(200, [{ id: 1, old_status: null, new_status: "pending_quote", changed_at: "2026-11-01T10:00:00Z", note: null }]);
  if (p.startsWith("/orders/latex/by-order/")) return jsonResponse(200, { id: 2, conversion_type: "word_to_latex" });
  if (p === "/orders/orders/5/download-file/1/")
    return new Response(new Blob(["%PDF-1.4"], { type: "application/pdf" }), {
      status: 200,
      headers: { "Content-Type": "application/pdf" },
    });
  return jsonResponse(404, {});
}

const signedIn = { auth: { user: null, token: fakeJwt(9999999999) } };

const ROUTES = [
  ["/", /Professional/i, null],
  ["/services/latex-writing", null, null],
  ["/services/data-analysis", null, null],
  ["/privacy-policy", "Privacy Policy", null],
  ["/terms", "Terms & Conditions", null],
  ["/refund-policy", "Refund & Cancellation Policy", null],
  ["/contact", "Contact Us", null],
  ["/login", "Welcome Back", null],
  ["/register", "Create Account", null],
  ["/forgot-password", "Reset Password", null],
  ["/no-such-page", "Page not found", null],
  ["/dashboard", "Dashboard", signedIn],
  ["/dashboard/orders", "My Orders", signedIn],
  ["/dashboard/orders/5", "Order #5", signedIn],
  ["/dashboard/profile", "My Profile", signedIn],
  ["/dashboard/coupons", "My Coupons", signedIn],
  ["/dashboard/quote-request", "Request a Quote", signedIn],
  ["/orders/create-latex", "Place LaTeX Order", signedIn],
  ["/orders/create-data-analysis", "Place Data Analysis Order", signedIn],
  ["/dashboard/payment/return?order_id=5&type=token", "Confirming your payment…", signedIn],
];

describe("route smoke test", () => {
  beforeEach(() => vi.stubGlobal("fetch", vi.fn(async (input) => fakeApi(input))));
  afterEach(() => vi.unstubAllGlobals());

  it.each(ROUTES)("renders %s", async (route, heading, preloadedState) => {
    renderWithProviders(<App />, { route, preloadedState: preloadedState ?? undefined });

    const h1 = await screen.findByRole("heading", { level: 1, ...(heading ? { name: heading } : {}) }, { timeout: 4000 });
    expect(h1).toBeInTheDocument();
    expect(screen.queryByText("Something went wrong")).not.toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("redirects signed-out users from the dashboard to login", async () => {
    renderWithProviders(<App />, { route: "/dashboard/orders" });
    expect(await screen.findByRole("heading", { name: "Welcome Back" }, { timeout: 4000 })).toBeInTheDocument();
  });

  it("sends signed-in users away from the login page", async () => {
    renderWithProviders(<App />, { route: "/login", preloadedState: signedIn });
    expect(await screen.findByRole("heading", { name: "Dashboard" }, { timeout: 4000 })).toBeInTheDocument();
  });

  it("lists order files, downloads with the access token, and locks the unpaid final file", async () => {
    URL.createObjectURL = vi.fn(() => "blob:mock");
    URL.revokeObjectURL = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    renderWithProviders(<App />, { route: "/dashboard/orders/5", preloadedState: signedIn });

    const download = await screen.findByRole("button", { name: /download main file/i }, { timeout: 4000 });
    expect(screen.getByText("Available after final payment")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /download final/i })).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("button", { name: /pay token/i })).toBeInTheDocument());

    await userEvent.click(download);

    await waitFor(() => expect(clickSpy).toHaveBeenCalled());
    const [url, init] = fetch.mock.calls.find(([input]) => String(input).includes("/download-file/1/"));
    // http:// from build_absolute_uri is rewritten onto the configured API origin
    expect(url).toBe(`${API_URL}/orders/orders/5/download-file/1/`);
    expect(init.headers.Authorization).toBe(`Bearer ${signedIn.auth.token}`);
    const saved = clickSpy.mock.contexts[0];
    expect(saved.download).toBe("order-5-client_main_file-v1.pdf");
  });
});
