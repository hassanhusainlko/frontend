import { createSlice } from "@reduxjs/toolkit";
import { readStoredToken } from "./session";

// Only the short-lived access token lives in JS. The refresh token is an
// HttpOnly cookie managed by the backend. Persistence to localStorage is
// handled by a store subscription (see app/store.js), keeping reducers pure.
const initialState = {
  user: null,
  token: readStoredToken(),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials(state, action) {
      const { user, token } = action.payload;
      if (user !== undefined) state.user = user;
      if (token !== undefined) state.token = token;
    },
    tokenRefreshed(state, action) {
      state.token = action.payload;
    },
    loggedOut(state) {
      state.user = null;
      state.token = null;
    },
  },
});

export const { setCredentials, tokenRefreshed, loggedOut } = authSlice.actions;

export default authSlice.reducer;
