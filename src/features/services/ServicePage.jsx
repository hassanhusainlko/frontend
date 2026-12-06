import { Link } from "react-router-dom";
import "./services.css";

/**
 * Shared layout for the public service pages (LaTeX writing, data analysis).
 * Section order: hero → proof points → services → tools → process → FAQ → final CTA.
 * Each page passes its content as `config`; see latex_writing.jsx for the shape.
 */
export default function ServicePage({ config }) {
  const { hero, highlights, services, tools, steps, faq, cta } = config;

  return (
    <div className="svc-page">
      {/* ── Hero ── */}
      <section className="svc-hero">
        <div className="container">
          <div className="svc-hero-grid">
            <div>
              <p className="svc-eyebrow">
                <i className={`fa-solid ${hero.eyebrowIcon}`} aria-hidden="true"></i>
                {hero.eyebrow}
              </p>
              <h1 className="svc-title">{hero.title}</h1>
              <p className="svc-lead">{hero.intro}</p>
              <div className="svc-actions">
                <Link to={hero.cta.to} className="btn-gold">
                  {hero.cta.label}
                  <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                </Link>
                <a href="#how-it-works" className="btn-outline-gold">How it works</a>
              </div>
            </div>
            <div className="svc-hero-visual" aria-hidden="true">{hero.visual}</div>
          </div>

          <ul className="svc-highlights">
            {highlights.map(({ icon, title, text }) => (
              <li key={title}>
                <span className="svc-highlight-icon" aria-hidden="true"><i className={`fa-solid ${icon}`}></i></span>
                <span>
                  <strong>{title}</strong>
                  <span>{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Services ── */}
      <section className="svc-section svc-section-alt" aria-labelledby="svc-services-title">
        <div className="container">
          <header className="svc-section-head">
            <h2 id="svc-services-title">{services.title}</h2>
            <p>{services.intro}</p>
          </header>
          <ul className="svc-cards">
            {services.items.map(({ icon, title, desc }) => (
              <li key={title} className="svc-card">
                <span className="svc-card-icon" aria-hidden="true"><i className={`fa-solid ${icon}`}></i></span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Tools / templates ── */}
      <section className="svc-section" aria-labelledby="svc-tools-title">
        <div className="container">
          <div className="svc-tools">
            <div>
              <h2 id="svc-tools-title" className="svc-h2">{tools.title}</h2>
              <p className="svc-muted">{tools.intro}</p>
            </div>
            <ul className="svc-chips">
              {tools.items.map(({ name, icon }) => (
                <li key={name}>
                  <i className={icon} aria-hidden="true"></i>
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Process ── */}
      <section id="how-it-works" className="svc-section svc-section-alt" aria-labelledby="svc-steps-title">
        <div className="container">
          <header className="svc-section-head">
            <h2 id="svc-steps-title">How it works</h2>
            <p>{steps.intro}</p>
          </header>
          <ol className="svc-steps">
            {steps.items.map(({ title, desc }, i) => (
              <li key={title}>
                <span className="svc-step-num" aria-hidden="true">{i + 1}</span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="svc-section" aria-labelledby="svc-faq-title">
        <div className="container">
          <header className="svc-section-head">
            <h2 id="svc-faq-title">Frequently asked questions</h2>
          </header>
          <div className="svc-faq">
            {faq.map(({ q, a }) => (
              <details key={q}>
                <summary>
                  {q}
                  <i className="fa-solid fa-chevron-down" aria-hidden="true"></i>
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="svc-section pt-0" aria-labelledby="svc-cta-title">
        <div className="container">
          <div className="svc-cta">
            <h2 id="svc-cta-title">{cta.title}</h2>
            <p>{cta.text}</p>
            <div className="svc-actions justify-content-center">
              <Link to={hero.cta.to} className="btn-gold btn-on-dark">
                {hero.cta.label}
                <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
              </Link>
              <Link to="/dashboard/quote-request" className="svc-cta-secondary">Request a quote first</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
