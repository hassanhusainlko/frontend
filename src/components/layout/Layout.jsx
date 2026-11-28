import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Footer from "./Footer";
import Nav from "./Nav";
import { useGetMeQuery } from "../../features/auth/authApi";
import { setCredentials } from "../../features/auth/authSlice";

export default function Layout() {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);
  // Cached by RTK Query, so navigating between pages doesn't refetch.
  const { data: me } = useGetMeQuery(undefined, { skip: !token });

  useEffect(() => {
    if (me) dispatch(setCredentials({ user: me }));
  }, [me, dispatch]);

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to content</a>
      <Nav />
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
