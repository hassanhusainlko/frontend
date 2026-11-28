import { configureStore, createListenerMiddleware } from "@reduxjs/toolkit";
import authReducer, { loggedOut } from "../features/auth/authSlice";
import { writeStoredToken } from "../features/auth/session";
import { api } from "./api";

/** Builds a store. Tests call this for an isolated instance per test. */
export function makeStore(preloadedState) {
  // When the session ends (logout or failed refresh), drop every cached API
  // response so the next user on this browser never sees the previous user's data.
  const sessionListener = createListenerMiddleware();
  sessionListener.startListening({
    actionCreator: loggedOut,
    effect: (action, listenerApi) => {
      listenerApi.dispatch(api.util.resetApiState());
    },
  });

  const store = configureStore({
    reducer: {
      auth: authReducer,
      [api.reducerPath]: api.reducer,
    },
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(sessionListener.middleware).concat(api.middleware),
  });

  // Persist the access token outside the reducers.
  let lastToken = store.getState().auth.token;
  store.subscribe(() => {
    const { token } = store.getState().auth;
    if (token !== lastToken) {
      lastToken = token;
      writeStoredToken(token);
    }
  });

  return store;
}

export const store = makeStore();
