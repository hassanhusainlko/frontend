import { Link } from "react-router-dom";
import StatusBadge from "../../../components/ui/StatusBadge";
import { getServiceIcon, getServiceLabel } from "../../orders/orderFlow";
import { formatDate, formatINR } from "../../../utils/format";

const RECENT_LIMIT = 5;

/** Most recent orders on the dashboard. Data comes from the parent's orders query. */
export default function OrdersList({ orders, isLoading, isError }) {
  const recent = orders.slice(0, RECENT_LIMIT);

  return (
    <section className="panel" aria-labelledby="recent-orders-title">
      <div className="panel-head">
        <h2 id="recent-orders-title" className="panel-title">
          <span className="panel-title-icon" aria-hidden="true"><i className="fa-solid fa-clock-rotate-left"></i></span>
          Recent orders
        </h2>
        {orders.length > 0 && (
          <Link to="/dashboard/orders" className="btn-text">
            View all<span className="visually-hidden"> orders</span>
            <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </Link>
        )}
      </div>

      {isLoading && (
        <div role="status" aria-label="Loading orders">
          {[0, 1, 2].map((i) => (
            <div key={i} className="mini-order" aria-hidden="true">
              <span className="skel" style={{ width: 40, height: 40, borderRadius: 8 }} />
              <div>
                <span className="skel mb-2" style={{ width: "40%", height: 14 }} />
                <span className="skel" style={{ width: "60%", height: 12 }} />
              </div>
              <span className="skel" style={{ width: 90, height: 22, borderRadius: 999 }} />
            </div>
          ))}
        </div>
      )}

      {isError && <p className="panel-body panel-hint mb-0">Orders couldn&apos;t be loaded.</p>}

      {!isLoading && !isError && orders.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon" aria-hidden="true"><i className="fa-solid fa-inbox"></i></div>
          <h3>No orders yet</h3>
          <p>Request a quote or start a new order using the buttons above. Your orders will show up here.</p>
        </div>
      )}

      {!isLoading && !isError && recent.length > 0 && (
        <ul className="mini-orders">
          {recent.map((order) => (
            <li key={order.id}>
              <Link to={`/dashboard/orders/${order.id}`} className="mini-order">
                <span className="svc-icon" aria-hidden="true">
                  <i className={`fa-solid ${getServiceIcon(order.service_category)}`}></i>
                </span>
                <div style={{ minWidth: 0 }}>
                  <div className="mini-order-title">
                    Order #{order.id}
                    {order.priority === "urgent" && (
                      <span className="tag tag-urgent ms-2"><i className="fa-solid fa-bolt" aria-hidden="true"></i>Urgent</span>
                    )}
                  </div>
                  <div className="mini-order-sub">
                    {getServiceLabel(order.service_category)} · {formatDate(order.created_at)}
                  </div>
                </div>
                <div className="mini-order-end">
                  <StatusBadge status={order.status} size="sm" />
                  {order.total > 0 && <span className="mini-order-amount">{formatINR(order.total)}</span>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
