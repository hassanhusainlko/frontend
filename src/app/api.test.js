import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeStore } from "./store";
import { ordersApi } from "../features/orders/ordersApi";
import { fakeJwt, jsonResponse, urlOf } from "../test/utils";

const OLD = fakeJwt(1);
const NEW = fakeJwt(9999999999);

const authHeader = (input, init) => {
  const headers = input instanceof Request ? input.headers : new Headers(init?.headers);
  return headers.get("Authorization");
};

describe("baseQueryWithReauth", () => {
  let fetchMock;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("refreshes the access token on 401 and retries the request", async () => {
    fetchMock.mockImplementation(async (input, init) => {
      const url = urlOf(input);
      if (url.endsWith("/auth/jwt/refresh/")) return jsonResponse(200, { access: NEW });
      if (authHeader(input, init) === `Bearer ${NEW}`) return jsonResponse(200, [{ id: 1 }]);
      return jsonResponse(401, { detail: "Token is invalid or expired" });
    });

    const store = makeStore({ auth: { user: null, token: OLD } });
    const result = await store.dispatch(ordersApi.endpoints.getOrders.initiate());

    expect(result.data).toEqual([{ id: 1 }]);
    expect(store.getState().auth.token).toBe(NEW);
    expect(localStorage.getItem("access_token")).toBe(NEW);

    const refreshCall = fetchMock.mock.calls.find(([input]) => urlOf(input).endsWith("/auth/jwt/refresh/"));
    expect(refreshCall[1]).toMatchObject({ method: "POST", credentials: "include" });
  });

  it("logs out and clears cached data when the refresh fails", async () => {
    fetchMock.mockImplementation(async (input) =>
      urlOf(input).endsWith("/auth/jwt/refresh/")
        ? jsonResponse(401, { detail: "No refresh cookie" })
        : jsonResponse(401, { detail: "Token is invalid or expired" })
    );

    const store = makeStore({ auth: { user: { email: "a@b.c" }, token: OLD } });
    const result = await store.dispatch(ordersApi.endpoints.getOrders.initiate());

    // The cache reset on logout discards the in-flight query, so no data comes back.
    expect(result.data).toBeUndefined();
    expect(store.getState().auth).toEqual({ user: null, token: null });
    expect(localStorage.getItem("access_token")).toBeNull();
    expect(store.getState().api.queries).toEqual({});
  });

  it("uses a single refresh for concurrent 401s", async () => {
    fetchMock.mockImplementation(async (input, init) => {
      const url = urlOf(input);
      if (url.endsWith("/auth/jwt/refresh/")) return jsonResponse(200, { access: NEW });
      if (authHeader(input, init) === `Bearer ${NEW}`) return jsonResponse(200, { id: 7 });
      return jsonResponse(401, {});
    });

    const store = makeStore({ auth: { user: null, token: OLD } });
    await Promise.all([
      store.dispatch(ordersApi.endpoints.getOrders.initiate()),
      store.dispatch(ordersApi.endpoints.getOrder.initiate(7)),
      store.dispatch(ordersApi.endpoints.getStatusHistory.initiate(7)),
    ]);

    const refreshCalls = fetchMock.mock.calls.filter(([input]) => urlOf(input).endsWith("/auth/jwt/refresh/"));
    expect(refreshCalls).toHaveLength(1);
  });

  it("does not try to refresh when nobody is logged in", async () => {
    fetchMock.mockResolvedValue(jsonResponse(401, {}));
    const store = makeStore({ auth: { user: null, token: null } });

    await store.dispatch(ordersApi.endpoints.getOrders.initiate());

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
