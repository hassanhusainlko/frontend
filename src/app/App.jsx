import { useLocation } from "react-router-dom";
import AppRoutes from "./routes.jsx";
import ErrorBoundary from "../components/ErrorBoundary.jsx";
import { usePageTitle } from "../hooks/usePageTitle";
import { useSessionBootstrap } from "../features/auth/useSessionBootstrap";

export default function App() {
  const { pathname } = useLocation();
  usePageTitle();
  useSessionBootstrap();

  return (
    <ErrorBoundary resetKey={pathname}>
      <AppRoutes />
    </ErrorBoundary>
  );
}
