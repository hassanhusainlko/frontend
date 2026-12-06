import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import PageHeader from "../../components/ui/PageHeader";
import UserInfoCard from "./components/UserInfoCard";
import ActionCenter from "./components/ActionCenter";
import OrdersList from "./components/OrdersList";
import CouponsSummary from "./components/CouponsSummary";
import { useGetOrdersQuery } from "../orders/ordersApi";
import { getStatusGroup } from "../orders/orderFlow";
import { getDisplayName } from "../auth/displayName";

const STATS = [
  { key: "action", label: "Needs your action", icon: "fa-bell", highlight: true },
  { key: "active", label: "In progress", icon: "fa-spinner", fg: "var(--color-info)", bg: "var(--color-info-bg)" },
  { key: "delivered", label: "Delivered", icon: "fa-circle-check", fg: "var(--color-success)", bg: "var(--color-success-bg)" },
  { key: "all", label: "Total orders", icon: "fa-layer-group" },
];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const user = useSelector((state) => state.auth.user);
  const { firstName } = getDisplayName(user);
  const { data: orders = [], isLoading, isError, refetch } = useGetOrdersQuery();

  const counts = { all: orders.length, action: 0, active: 0, delivered: 0, cancelled: 0 };
  for (const o of orders) {
    const g = getStatusGroup(o.status);
    if (g) counts[g] += 1;
  }
  const ready = !isLoading && !isError;

  return (
    <div className="page-shell">
      <div className="container">
        <PageHeader
          title="Dashboard"
          subtitle={`${greeting()}${firstName ? `, ${firstName}` : ""}. Here's where your orders stand.`}
          actions={
            <>
              <Link to="/orders/create-latex" className="btn-outline-gold btn-compact">
                <i className="fa-solid fa-file-code" aria-hidden="true"></i>New LaTeX order
              </Link>
              <Link to="/orders/create-data-analysis" className="btn-outline-gold btn-compact">
                <i className="fa-solid fa-chart-column" aria-hidden="true"></i>New data analysis
              </Link>
              <Link to="/dashboard/quote-request" className="btn-gold btn-compact">
                <i className="fa-solid fa-file-invoice" aria-hidden="true"></i>Request a quote
              </Link>
            </>
          }
        />

        {isError && (
          <div className="alert-royal-error inline-error mb-4" role="alert">
            <span>Couldn&apos;t load your orders.</span>
            <button type="button" className="btn-outline-gold btn-compact" onClick={refetch}>
              <i className="fa-solid fa-rotate-right" aria-hidden="true"></i>Retry
            </button>
          </div>
        )}

        <div className="stat-grid">
          {STATS.map((s) => {
            const value = ready ? counts[s.key] : null;
            const highlight = s.highlight && value > 0;
            return (
              <Link
                key={s.key}
                to={s.key === "all" ? "/dashboard/orders" : `/dashboard/orders?status=${s.key}`}
                className={`stat-tile${highlight ? " is-highlight" : ""}`}
                style={{ "--stat-fg": s.fg, "--stat-bg": s.bg }}
                aria-label={value === null ? `${s.label}: loading` : `${s.label}: ${value}. View orders`}
              >
                <div className="stat-tile-top">
                  <span className="stat-label">{s.label}</span>
                  <span className="stat-icon" aria-hidden="true"><i className={`fa-solid ${s.icon}`}></i></span>
                </div>
                <div className="stat-value">
                  {value === null ? <span className="skel" style={{ width: 40, height: 30 }} /> : value}
                </div>
              </Link>
            );
          })}
        </div>

        <div className="acct-grid">
          <div className="acct-stack">
            {ready && <ActionCenter orders={orders} />}
            <OrdersList orders={orders} isLoading={isLoading} isError={isError} />
          </div>

          <aside className="acct-stack" aria-label="Account">
            <UserInfoCard />
            <CouponsSummary />
          </aside>
        </div>
      </div>
    </div>
  );
}
