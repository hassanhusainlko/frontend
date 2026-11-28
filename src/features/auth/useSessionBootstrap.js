import { useEffect } from "react";
import { useDispatch, useStore } from "react-redux";
import { refreshSession } from "../../app/api";
import { isTokenExpired } from "./session";

/**
 * On app start, if the stored access token has expired, try to renew it with
 * the refresh cookie straight away. If that fails the user is logged out, so
 * the UI never shows a "logged in" state that every request would reject.
 */
export function useSessionBootstrap() {
  const dispatch = useDispatch();
  const store = useStore();

  useEffect(() => {
    const { token } = store.getState().auth;
    if (token && isTokenExpired(token)) {
      refreshSession(dispatch);
    }
  }, [dispatch, store]);
}
