import { useEffect } from "react";
import UserInfoCard from "./components/UserInfoCard";
import QuoteGenerator from "./components/QuoteGenerator";
import OrderTypeButtons from "./components/OrderTypeButtons";
import OrdersList from "./components/OrdersList";
import { useLazyGetProfileQuery } from "../profile/profileApi";
import { useGetOrdersQuery } from "../orders/ordersApi";
import { useGetMyCouponsQuery } from "../coupons/couponsApi";

function StatCard({ icon, label, value, bg, iconColor }) {
  return (
    <div className="card-royal p-3 h-100">
      <div className="d-flex align-items-center gap-3">
        <div style={{
          width: 44, height: 44, borderRadius: "var(--radius-sm)",
          background: bg || "rgba(var(--brand-rgb),0.08)",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
        }}>
          <i className={`fa-solid ${icon}`} style={{ color: iconColor || "var(--color-crimson)", fontSize: "1.05rem" }} aria-hidden="true"></i>
        </div>
        <div>
          <div style={{ fontSize: "0.72rem", color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 2 }}>{label}</div>
          <div style={{ fontSize: "1.6rem", fontWeight: 700, color: "var(--color-text-primary)", lineHeight: 1.1, fontFamily: "var(--font-heading)" }}>
            {value ?? <span className="skeleton-block" aria-label="Loading" />}
          </div>
        </div>
      </div>
    </div>
  );
}

const IN_PROGRESS = new Set([
  "confirmed",
  "assigned",
  "in_progress",
  "preview_submitted",
  "revision_requested",
  "preview_approved",
]);

export default function Dashboard() {
  const [triggerGetProfile] = useLazyGetProfileQuery();
  const { data: orders = [], isLoading: ordersLoading, isError: ordersError, refetch: refetchOrders } = useGetOrdersQuery();
  const { data: coupons = [] } = useGetMyCouponsQuery();

  useEffect(() => {
    triggerGetProfile();
  }, [triggerGetProfile]);

  // null while loading → StatCard shows a skeleton instead of a misleading 0
  const count = (fn) => (ordersLoading || ordersError ? null : orders.filter(fn).length);
  const totalOrders = count(() => true);
  const inProgress = count((o) => IN_PROGRESS.has(o.status));
  const delivered = count((o) => o.status === "delivered");

  return (
    <div className="page-shell">
      <div className="container">
        {/* Page title */}
        <div className="d-flex align-items-center gap-3 mb-4">
          <div style={{ width: 4, height: 32, background: "var(--gradient-royal)", borderRadius: 2 }}></div>
          <h1 className="page-title">Dashboard</h1>
        </div>

        {ordersError && (
          <div className="alert-royal-error mb-4 d-flex align-items-center justify-content-between flex-wrap gap-2" role="alert">
            <span>Couldn&apos;t load your order stats.</span>
            <button type="button" className="btn-outline-gold" style={{ fontSize: "0.8rem", padding: "0.3rem 0.9rem" }} onClick={refetchOrders}>
              Retry
            </button>
          </div>
        )}

        {/* Stat cards */}
        <div className="row g-3 mb-4">
          <div className="col-6 col-lg-4">
            <StatCard
              icon="fa-list-check"
              label="Total Orders"
              value={totalOrders}
              bg="rgba(30,41,59,0.07)"
              iconColor="var(--color-primary)"
            />
          </div>
          <div className="col-6 col-lg-4">
            <StatCard
              icon="fa-hourglass-half"
              label="In Progress"
              value={inProgress}
              bg="rgba(var(--brand-rgb),0.07)"
              iconColor="#7C3AED"
            />
          </div>
          <div className="col-6 col-lg-4">
            <StatCard
              icon="fa-circle-check"
              label="Delivered"
              value={delivered}
              bg="rgba(5,150,105,0.08)"
              iconColor="#059669"
            />
          </div>
        </div>

        <div className="row g-4">
          <div className="col-12 col-lg-4 col-xl-3">
            <UserInfoCard />
          </div>
          <div className="col-12 col-lg-8 col-xl-9">
            <QuoteGenerator />
            <OrderTypeButtons />

            {coupons.length > 0 && (
              <div className="card-royal p-4 mb-4">
                <h6 style={{ color: "var(--color-text-primary)", fontWeight: 700, marginBottom: "0.75rem" }}>
                  <i className="fa-solid fa-tag me-2" style={{ color: "var(--color-crimson)" }}></i>My Coupons
                </h6>
                <div className="row g-3">
                  {coupons.map((c) => (
                    <div key={c.id} className="col-12 col-sm-6 col-lg-4">
                      <div style={{ padding: "0.75rem", borderRadius: "var(--radius-md)", background: "var(--color-bg-input)", border: "1px dashed var(--color-border)", height: "100%" }}>
                        <div className="d-flex align-items-center justify-content-between mb-2">
                          <span style={{ color: "var(--color-crimson)", fontWeight: 700, fontFamily: "monospace", fontSize: "0.95rem" }}>{c.code}</span>
                          <span style={{ fontSize: "0.7rem", color: "var(--color-text-muted)", textTransform: "capitalize" }}>{c.coupon_type}</span>
                        </div>
                        <div style={{ fontSize: "0.82rem", color: "var(--color-text-primary)", fontWeight: 600, marginBottom: "0.25rem" }}>
                          {c.discount}% Off
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>
                          {c.max_discount ? `Max discount ₹${c.max_discount}` : "No max limit"}
                          {c.minimum_order_amount > 0 ? ` · Min order ₹${c.minimum_order_amount}` : ""}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="row g-3">
              <div className="col-12">
                <OrdersList />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
