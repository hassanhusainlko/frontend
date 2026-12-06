import { Link } from "react-router-dom";
import { getNextStep, getServiceLabel, needsAction } from "../../orders/orderFlow";

/** Orders waiting on the client (payment due, preview to review). Hidden when there are none. */
export default function ActionCenter({ orders }) {
  const pending = orders.filter(needsAction);
  if (pending.length === 0) return null;

  return (
    <section className="panel" aria-labelledby="action-center-title">
      <div className="panel-head">
        <h2 id="action-center-title" className="panel-title">
          <span className="panel-title-icon" aria-hidden="true"><i className="fa-solid fa-bell"></i></span>
          Waiting on you
        </h2>
        <span className="tag tag-brand">{pending.length} to do</span>
      </div>
      <ul className="action-list">
        {pending.map((order) => {
          const step = getNextStep(order);
          const to = step.cta?.kind === "pay"
            ? `/dashboard/payment/${order.id}?type=${step.cta.type}`
            : `/dashboard/orders/${order.id}`;
          return (
            <li key={order.id} className="action-item">
              <span className="action-item-icon" aria-hidden="true"><i className={`fa-solid ${step.icon}`}></i></span>
              <div className="action-item-text">
                <div className="action-item-title">{step.title}</div>
                <div className="action-item-sub">
                  <Link to={`/dashboard/orders/${order.id}`} className="text-link-brand">Order #{order.id}</Link>
                  {" · "}{getServiceLabel(order.service_category)}
                </div>
              </div>
              <Link to={to} className="btn-gold btn-compact">
                {step.label}
                <span className="visually-hidden"> for order #{order.id}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
