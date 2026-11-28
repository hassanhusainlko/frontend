import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import LoginDashboard from "./LoginDashboard";
import { jsonResponse, renderWithProviders, urlOf } from "../../test/utils";

function renderLogin() {
  return renderWithProviders(
    <Routes>
      <Route path="/login" element={<LoginDashboard />} />
      <Route path="/dashboard" element={<h1>Dashboard page</h1>} />
    </Routes>,
    { route: "/login" }
  );
}

describe("Login", () => {
  let fetchMock;
  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("requires email and password", async () => {
    renderLogin();
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(await screen.findByText("Email and password are required.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("signs in, stores the token, and goes to the dashboard", async () => {
    fetchMock.mockImplementation(async (input) =>
      urlOf(input).endsWith("/auth/jwt/create/")
        ? jsonResponse(200, { access: "new-access-token" })
        : jsonResponse(404, {})
    );
    const { store } = renderLogin();

    await userEvent.type(screen.getByLabelText(/email address/i), "user@example.com");
    await userEvent.type(screen.getByLabelText(/^password/i), "s3cret!");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(await screen.findByRole("heading", { name: "Dashboard page" })).toBeInTheDocument();
    expect(store.getState().auth.token).toBe("new-access-token");

    const [request] = fetchMock.mock.calls[0];
    expect(request.method).toBe("POST");
    expect(request.credentials).toBe("include");
    expect(request.headers.get("Authorization")).toBeNull();
    expect(await request.clone().json()).toEqual({ email: "user@example.com", password: "s3cret!" });
  });

  it("shows the server's error message on bad credentials", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(401, { detail: "No active account found with the given credentials" })
    );
    renderLogin();

    await userEvent.type(screen.getByLabelText(/email address/i), "user@example.com");
    await userEvent.type(screen.getByLabelText(/^password/i), "wrong");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(
      await screen.findByText("No active account found with the given credentials")
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Dashboard page" })).not.toBeInTheDocument();
  });

  it("lets the password be shown and hidden from the keyboard", async () => {
    renderLogin();
    const password = screen.getByLabelText(/^password/i);
    const toggle = screen.getByRole("button", { name: /show password/i });

    expect(password).toHaveAttribute("type", "password");
    toggle.focus();
    await userEvent.keyboard("{Enter}");
    expect(password).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: /hide password/i })).toBeInTheDocument();
  });
});
