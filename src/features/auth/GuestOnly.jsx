import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./useAuth";

/** For login/register: signed-in users are sent to their dashboard instead. */
export default function GuestOnly() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />;
}
