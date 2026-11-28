import { Link } from "react-router-dom";
import { useGetOrdersQuery } from "../../orders/ordersApi";
import StatusBadge from "../../../components/ui/StatusBadge";
import Spinner from "../../../components/ui/Spinner";
import { SERVICE_LABELS, getPriorityLabel } from "../../../constants/orderTypes";

export default function OrdersList() {
  const { data: orders = [], isLoading, error, refetch } = useGetOrdersQuery();

  return (
    <div className="card-royal p-4 h-100">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h2 style={{ color: "var(--color-text-primary)", fontWeight: 700, margin: 0, fontSize: "1rem" }}>
          <i className="fa-solid fa-list-check me-2" style={{ color: "var(--color-crimson)" }} aria-hidden="true"></i>Recent Orders
        </h2>
        <Link to="/dashboard/orders" className="text-link-brand">
          View all <i className="fa-solid fa-arrow-right ms-1" aria-hidden="true"></i>
        </Link>
      </div>

      {isLoading && <Spinner size="sm" label="Loading orders…" className="text-royal-muted" />}

      {error && (
        <div className="alert-royal-error d-flex align-items-center justify-content-between gap-2" role="alert" style={{ fontSize: "0.83rem", padding: "0.6rem 0.9rem" }}>
          Failed to load orders.
          <button type="button" className="btn-outline-gold" style={{ fontSize: "0.75rem", padding: "0.2rem 0.75rem" }} onClick={refetch}>
            Retry
          </button>
        </div>
      )}

      {!isLoading && !error && orders.length === 0 && (
        <div className="text-center py-3">
          <i className="fa-solid fa-inbox" style={{ color: "#C4C4C4", fontSize: "2rem", marginBottom: "0.5rem", display: "block" }} aria-hidden="true"></i>
          <p className="text-royal-muted mb-2" style={{ fontSize: "0.85rem" }}>No orders placed yet.</p>
          <Link to="/dashboard/quote-request" className="btn-gold" style={{ textDecoration: "none", fontSize: "0.8rem", padding: "0.4rem 1.2rem" }}>
            Get a Quote
          </Link>
        </div>
      )}

      {!isLoading && !error && orders.length > 0 && (
        <ul className="recent-orders">
          {orders.slice(0, 8).map((order) => (
            <li key={order.id}>
              <Link to={`/dashboard/orders/${order.id}`} className="recent-order">
                <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
                  <div className="d-flex align-items-center gap-2">
                    <span className="recent-order-id">#{order.id}</span>
                    <span className="recent-order-service">
                      {SERVICE_LABELS[order.service_category] || order.service_category?.replace(/_/g, " ") || "—"}
                    </span>
                  </div>
                  <StatusBadge status={order.status} size="sm" />
                </div>
                {order.priority && (
                  <div className="recent-order-meta">Priority: {getPriorityLabel(order.priority)}</div>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
