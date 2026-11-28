import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { render } from "@testing-library/react";
import { makeStore } from "../app/store";

/** Renders UI with a fresh Redux store and an in-memory router. */
export function renderWithProviders(ui, { preloadedState, route = "/", store = makeStore(preloadedState) } = {}) {
  const result = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </Provider>
  );
  return { store, ...result };
}

/** A fake JWT whose payload has the given `exp` (seconds since epoch). */
export function fakeJwt(exp) {
  const b64 = (obj) => btoa(JSON.stringify(obj)).replace(/=+$/, "");
  return `${b64({ alg: "HS256" })}.${b64({ exp })}.signature`;
}

/** Builds a fetch Response with a JSON body. */
export function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/** URL of a fetch call, whether it was made with a Request or a string. */
export const urlOf = (input) => (typeof input === "string" ? input : input.url);
