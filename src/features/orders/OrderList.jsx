import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useGetOrdersQuery } from "./ordersApi";
import StatusBadge from "../../components/ui/StatusBadge";
import PageHeader from "../../components/ui/PageHeader";
import {
  STATUS_GROUPS,
  getNextStep,
  getServiceIcon,
  getServiceLabel,
  getStatusGroup,
  needsAction,
} from "./orderFlow";
import { getStatusMeta } from "../../constants/orderStatus";
import { formatDate, formatINR } from "../../utils/format";
import "./order.css";

const FILTERS = [{ key: "all", label: "All" }, ...STATUS_GROUPS.map(({ key, label }) => ({ key, label }))];

function OrderRow({ order }) {
  const status = order.status || "pending_quote";
  const { accent, label: statusLabel } = getStatusMeta(status);
  const serviceLabel = getServiceLabel(order.service_category);
  const action = needsAction(order) ? getNextStep(order).label : null;
  const amount = order.total > 0 ? formatINR(order.total) : null;

  return (
    <li>
      <Link
        to={`/dashboard/orders/${order.id}`}
        className="order-row"
        style={{ "--accent": accent }}
        aria-label={`Order #${order.id}, ${serviceLabel}, ${statusLabel}${action ? `, action needed: ${action}` : ""}`}
      >
        <span className="svc-icon" aria-hidden="true">
          <i className={`fa-solid ${getServiceIcon(order.service_category)}`}></i>
        </span>

        <span className="order-col-main">
          <span className="order-row-id">Order #{order.id}</span>
          <span className="order-row-sub">
            {serviceLabel}
            {order.created_at && <> · {formatDate(order.created_at)}</>}
            <span className="d-md-none"> · {amount || "Quote pending"}</span>
          </span>
        </span>

        <span className="order-col-priority">
          {order.priority === "urgent" ? (
            <span className="tag tag-urgent"><i className="fa-solid fa-bolt" aria-hidden="true"></i>Urgent</span>
          ) : (
            <span className="tag">Standard</span>
          )}
        </span>

        <span className="order-col-amount">
          {amount ? <span className="order-row-amount">{amount}</span> : <span className="order-row-tbd">Quote pending</span>}
        </span>

        <span className="order-col-status">
          <StatusBadge status={status} size="sm" />
          {action && (
            <span className="order-row-action">
              <i className="fa-solid fa-circle-exclamation" aria-hidden="true"></i>{action}
            </span>
          )}
        </span>

        <i className="fa-solid fa-chevron-right order-col-chevron" aria-hidden="true"></i>
      </Link>
    </li>
  );
}

function SkeletonRows() {
  return (
    <ul className="order-rows" role="status" aria-label="Loading orders">
      {[0, 1, 2, 3].map((i) => (
        <li key={i} className="order-row" aria-hidden="true">
          <span className="skel" style={{ width: 40, height: 40, borderRadius: 8 }} />
          <span className="order-col-main">
            <span className="skel mb-2" style={{ width: 120, height: 14 }} />
            <span className="skel" style={{ width: 180, height: 12 }} />
          </span>
          <span className="order-col-priority"><span className="skel" style={{ width: 70, height: 20, borderRadius: 999 }} /></span>
          <span className="order-col-amount"><span className="skel ms-auto" style={{ width: 60, height: 14 }} /></span>
          <span className="order-col-status"><span className="skel" style={{ width: 110, height: 20, borderRadius: 999 }} /></span>
        </li>
      ))}
    </ul>
  );
}

export default function OrderList() {
  const { data: orders = [], isLoading, isError, refetch } = useGetOrdersQuery();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");

  const requested = params.get("status");
  const filter = FILTERS.some((f) => f.key === requested) ? requested : "all";
  const sort = params.get("sort") === "oldest" ? "oldest" : "newest";

  const setParam = (key, value, fallback) => {
    const next = new URLSearchParams(params);
    if (value === fallback) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const counts = useMemo(() => {
    const c = { all: orders.length };
    for (const o of orders) {
      const g = getStatusGroup(o.status);
      if (g) c[g] = (c[g] || 0) + 1;
    }
    return c;
  }, [orders]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, "");
    const list = orders.filter((o) => {
      if (filter !== "all" && getStatusGroup(o.status) !== filter) return false;
      if (!q) return true;
      return (
        String(o.id).includes(q) ||
        getServiceLabel(o.service_category).toLowerCase().includes(q) ||
        getStatusMeta(o.status).label.toLowerCase().includes(q)
      );
    });
    const time = (o) => (o.created_at ? new Date(o.created_at).getTime() : o.id);
    return list.sort((a, b) => (sort === "oldest" ? time(a) - time(b) : time(b) - time(a)));
  }, [orders, filter, query, sort]);

  const hasOrders = !isLoading && !isError && orders.length > 0;
  const clearFilters = () => {
    setQuery("");
    setParams(new URLSearchParams(), { replace: true });
  };

  return (
    <div className="page-shell">
      <div className="container">
        <PageHeader
          title="My Orders"
          subtitle={
            hasOrders
              ? `${orders.length} order${orders.length !== 1 ? "s" : ""}${counts.action ? ` · ${counts.action} waiting on you` : ""}`
              : "Track progress, payments and files for every order."
          }
          actions={
            <>
              <Link to="/orders/create-latex" className="btn-outline-gold btn-compact">
                <i className="fa-solid fa-file-code" aria-hidden="true"></i>New LaTeX order
              </Link>
              <Link to="/orders/create-data-analysis" className="btn-gold btn-compact">
                <i className="fa-solid fa-chart-column" aria-hidden="true"></i>New data analysis
              </Link>
            </>
          }
        />

        {isLoading && <SkeletonRows />}

        {isError && (
          <div className="panel empty-state" role="alert">
            <div className="empty-state-icon" style={{ background: "var(--color-error-bg)", color: "#B91C1C" }} aria-hidden="true">
              <i className="fa-solid fa-triangle-exclamation"></i>
            </div>
            <h2>Couldn&apos;t load your orders</h2>
            <p>Check your connection and try again.</p>
            <button type="button" className="btn-outline-gold btn-compact" onClick={refetch}>
              <i className="fa-solid fa-rotate-right" aria-hidden="true"></i>Retry
            </button>
          </div>
        )}

        {!isLoading && !isError && orders.length === 0 && (
          <div className="panel empty-state">
            <div className="empty-state-icon" aria-hidden="true"><i className="fa-solid fa-folder-open"></i></div>
            <h2>No orders yet</h2>
            <p>Place your first order and you&apos;ll be able to track its progress, payments and files here.</p>
            <div className="empty-state-actions">
              <Link to="/orders/create-latex" className="btn-outline-gold btn-compact">LaTeX order</Link>
              <Link to="/orders/create-data-analysis" className="btn-gold btn-compact">Data analysis order</Link>
            </div>
          </div>
        )}

        {hasOrders && (
          <>
            <div className="orders-toolbar">
              <div className="chip-row" role="group" aria-label="Filter by status">
                {FILTERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    className={`chip-filter${filter === f.key ? " is-active" : ""}${f.key === "action" && counts.action ? " is-alert" : ""}`}
                    aria-pressed={filter === f.key}
                    onClick={() => setParam("status", f.key, "all")}
                  >
                    {f.label}
                    <span className="chip-count">{counts[f.key] || 0}</span>
                  </button>
                ))}
              </div>

              <div className="toolbar-right">
                <div className="search-field">
                  <label htmlFor="order-search" className="visually-hidden">Search orders</label>
                  <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                  <input
                    id="order-search"
                    type="search"
                    className="form-control form-control-royal"
                    placeholder="Search by order # or service"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <label htmlFor="order-sort" className="visually-hidden">Sort orders</label>
                <select
                  id="order-sort"
                  className="form-select form-select-royal sort-select"
                  value={sort}
                  onChange={(e) => setParam("sort", e.target.value, "newest")}
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                </select>
              </div>
            </div>

            <p className="visually-hidden" aria-live="polite">
              Showing {visible.length} of {orders.length} orders
            </p>

            {visible.length === 0 ? (
              <div className="panel empty-state">
                <div className="empty-state-icon" aria-hidden="true"><i className="fa-solid fa-filter-circle-xmark"></i></div>
                <h2>No matching orders</h2>
                <p>Try a different search or status filter.</p>
                <button type="button" className="btn-outline-gold btn-compact" onClick={clearFilters}>Clear filters</button>
              </div>
            ) : (
              <>
                <div className="order-list-header" aria-hidden="true">
                  <span></span>
                  <span>Order</span>
                  <span>Priority</span>
                  <span className="text-end">Amount</span>
                  <span>Status</span>
                  <span></span>
                </div>
                <ul className="order-rows">
                  {visible.map((order) => (
                    <OrderRow key={order.id} order={order} />
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
