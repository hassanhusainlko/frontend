import { Link } from "react-router-dom";

/**
 * Standard header for the account pages: optional breadcrumb trail, the page's
 * single <h1>, a supporting line, and right-aligned actions.
 * `crumbs` is [{ label, to? }]; the last crumb is the current page.
 */
export default function PageHeader({ title, subtitle, crumbs, actions, meta }) {
  return (
    <header className="pg-head">
      {crumbs?.length > 0 && (
        <nav aria-label="Breadcrumb">
          <ol className="crumbs">
            {crumbs.map((c, i) => {
              const last = i === crumbs.length - 1;
              return (
                <li key={c.label}>
                  {c.to && !last ? (
                    <Link to={c.to}>{c.label}</Link>
                  ) : (
                    <span aria-current={last ? "page" : undefined}>{c.label}</span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}
      <div className="pg-head-row">
        <div className="pg-head-text">
          <h1 className="pg-title">{title}</h1>
          {subtitle && <p className="pg-subtitle">{subtitle}</p>}
          {meta && <div className="pg-meta">{meta}</div>}
        </div>
        {actions && <div className="pg-actions">{actions}</div>}
      </div>
    </header>
  );
}
