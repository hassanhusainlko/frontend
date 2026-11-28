import { Link, useNavigate } from "react-router-dom";
import { useGetOrdersQuery } from "./ordersApi";
import StatusBadge from "../../components/ui/StatusBadge";
import { getStatusMeta } from "../../constants/orderStatus";
import { getPriorityLabel } from "../../constants/orderTypes";
import "./order.css";

const SERVICE_LABELS = {
  data_analysis:        "Data Analysis",
  latex:                "LaTeX",
  word_to_latex:        "Word → LaTeX",
  pdf_to_latex:         "PDF → LaTeX",
  editable_pdf_to_latex:"Editable PDF → LaTeX",
  latex_editing:        "LaTeX Editing",
};

const SERVICE_ICON = {
  data_analysis:        "fa-chart-line",
  latex:                "fa-file-pen",
  word_to_latex:        "fa-file-word",
  pdf_to_latex:         "fa-file-pdf",
  editable_pdf_to_latex:"fa-file-pdf",
  latex_editing:        "fa-file-pen",
};

function OrderRow({ order }) {
  const status = order.status || "pending_quote";
  const { accent } = getStatusMeta(status);
  const icon = SERVICE_ICON[order.service_category] || "fa-file-lines";
  const serviceLabel =
    SERVICE_LABELS[order.service_category] ||
    order.service_category?.replace(/_/g, " ") ||
    "Order";

  return (
    <Link
      to={`/dashboard/orders/${order.id}`}
      className="order-row"
      style={{ borderLeftColor: accent }}
      aria-label={`Order #${order.id}, ${serviceLabel}, ${getStatusMeta(status).label}`}
    >
      <div className="order-col-icon" aria-hidden="true">
        <i className={`fa-solid ${icon}`}></i>
      </div>

      <div className="order-col-main">
        <div className="order-row-id">#{order.id}</div>
        <div className="order-row-service">{serviceLabel}</div>
      </div>

      <div className="order-col-priority d-none d-sm-block">
        {order.priority === "urgent" ? (
          <span className="priority-pill priority-pill-urgent">
            <i className="fa-solid fa-bolt" aria-hidden="true"></i> Urgent
          </span>
        ) : (
          <span className="priority-pill">{getPriorityLabel(order.priority)}</span>
        )}
      </div>

      <div className="order-col-amount d-none d-sm-block">
        {order.final_amount ? (
          <span className="order-row-amount">₹{order.final_amount}</span>
        ) : (
          <span className="order-row-tbd">TBD</span>
        )}
      </div>

      <div className="order-col-status">
        <StatusBadge status={status} className="d-none d-md-inline-flex" />
        <StatusBadge status={status} size="sm" className="d-md-none" />
      </div>

      <i className="fa-solid fa-chevron-right order-col-chevron" aria-hidden="true"></i>
    </Link>
  );
}

export default function OrderList() {
  const navigate = useNavigate();
  const { data: orders, isLoading, isError, refetch } = useGetOrdersQuery();

  return (
    <div className="page-shell">
      <div className="container">

        {/* ── Header ── */}
        <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-3">
          <div className="d-flex align-items-center gap-3">
            <div style={{ width: 4, height: 36, background: "var(--gradient-royal)", borderRadius: 2, flexShrink: 0 }}></div>
            <div>
              <h1 className="page-title">My Orders</h1>
              {!isLoading && orders && (
                <p style={{ margin: 0, fontSize: "0.77rem", color: "var(--color-text-muted)", marginTop: 1 }}>
                  {orders.length} order{orders.length !== 1 ? "s" : ""} total
                </p>
              )}
            </div>
          </div>

          <div className="d-flex gap-2 flex-wrap">
            <button
              className="btn-outline-gold"
              style={{ fontSize: "0.84rem", padding: "0.48rem 1.1rem" }}
              onClick={() => navigate("/orders/create-latex")}
            >
              <i className="fa-solid fa-file-pen me-2"></i>New LaTeX
            </button>
            <button
              className="btn-gold"
              style={{ fontSize: "0.84rem", padding: "0.48rem 1.1rem" }}
              onClick={() => navigate("/orders/create-data-analysis")}
            >
              <i className="fa-solid fa-chart-line me-2"></i>New Data Analysis
            </button>
          </div>
        </div>

        {/* ── Loading ── */}
        {isLoading && (
          <div className="text-center py-5">
            <div className="spinner-royal mx-auto mb-3" role="status" aria-label="Loading"></div>
            <p className="text-royal-muted" style={{ fontSize: "0.9rem" }}>Loading your orders…</p>
          </div>
        )}

        {/* ── Error ── */}
        {isError && (
          <div className="card-royal p-4 text-center">
            <div className="alert-royal-error mb-3" role="alert">
              <i className="fa-solid fa-circle-exclamation me-2"></i>
              Failed to load orders. Please check your connection and try again.
            </div>
            <button className="btn-outline-gold" onClick={refetch}>
              <i className="fa-solid fa-rotate-right me-2"></i>Retry
            </button>
          </div>
        )}

        {/* ── Empty state ── */}
        {!isLoading && !isError && (!orders || orders.length === 0) && (
          <div className="card-royal p-5 text-center">
            <div style={{
              width: 72, height: 72, borderRadius: "50%",
              background: "var(--color-primary-xsubtle)",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 1.25rem",
            }}>
              <i className="fa-solid fa-folder-open" style={{ color: "var(--color-primary)", fontSize: "1.6rem", opacity: 0.5 }}></i>
            </div>
            <h5 style={{ color: "var(--color-text-primary)", fontWeight: 700, marginBottom: "0.4rem" }}>No orders yet</h5>
            <p className="text-royal-muted mb-4" style={{ fontSize: "0.9rem", maxWidth: 300, margin: "0 auto 1.5rem" }}>
              Place your first order to get started with our services.
            </p>
            <div className="d-flex gap-3 justify-content-center flex-wrap">
              <button className="btn-outline-gold" onClick={() => navigate("/orders/create-latex")}>
                <i className="fa-solid fa-file-pen me-2"></i>LaTeX Order
              </button>
              <button className="btn-gold" onClick={() => navigate("/orders/create-data-analysis")}>
                <i className="fa-solid fa-chart-line me-2"></i>Data Analysis
              </button>
            </div>
          </div>
        )}

        {/* ── Order list ── */}
        {!isLoading && !isError && orders && orders.length > 0 && (
          <>
            {/* Column labels (desktop only) — share widths with .order-row */}
            <div className="order-list-header d-none d-md-flex" aria-hidden="true">
              <div className="order-col-icon order-col-icon-blank"></div>
              <div className="order-col-main">Order</div>
              <div className="order-col-priority">Priority</div>
              <div className="order-col-amount">Amount</div>
              <div className="order-col-status">Status</div>
              <div className="order-col-chevron"></div>
            </div>

            <div className="d-flex flex-column gap-2">
              {orders.map((order) => (
                <OrderRow key={order.id} order={order} />
              ))}
            </div>
          </>
        )}

      </div>
    </div>
  );
}
