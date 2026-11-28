import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { SITE } from "../config/site";

// First matching pattern wins. Keep specific routes above general ones.
const TITLES = [
  [/^\/$/, null],
  [/^\/services\/latex-writing/, "LaTeX Writing Services"],
  [/^\/services\/data-analysis/, "Data Analysis Services"],
  [/^\/login/, "Sign In"],
  [/^\/register/, "Create Account"],
  [/^\/activate\//, "Activate Account"],
  [/^\/forgot-password/, "Reset Password"],
  [/^\/password\/reset\/confirm/, "Set New Password"],
  [/^\/privacy-policy/, "Privacy Policy"],
  [/^\/terms/, "Terms & Conditions"],
  [/^\/refund-policy/, "Refund & Cancellation Policy"],
  [/^\/contact/, "Contact Us"],
  [/^\/dashboard\/orders\/(\d+)/, (m) => `Order #${m[1]}`],
  [/^\/dashboard\/orders/, "My Orders"],
  [/^\/dashboard\/profile/, "My Profile"],
  [/^\/dashboard\/coupons/, "My Coupons"],
  [/^\/dashboard\/quote-request/, "Request a Quote"],
  [/^\/dashboard\/payment\/return/, "Payment Status"],
  [/^\/dashboard\/payment/, "Payment"],
  [/^\/dashboard/, "Dashboard"],
  [/^\/orders\/create-latex/, "New LaTeX Order"],
  [/^\/orders\/create-data-analysis/, "New Data Analysis Order"],
];

const DEFAULT_TITLE = `${SITE.name} — Professional LaTeX & Data Analysis Services`;

/** Sets document.title from the current route. Mount once near the router root. */
export function usePageTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    for (const [pattern, title] of TITLES) {
      const match = pathname.match(pattern);
      if (!match) continue;
      const resolved = typeof title === "function" ? title(match) : title;
      document.title = resolved ? `${resolved} | ${SITE.name}` : DEFAULT_TITLE;
      return;
    }
    document.title = DEFAULT_TITLE;
  }, [pathname]);
}
