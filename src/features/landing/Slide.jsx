import { Link } from "react-router-dom";
import { HERO_STATS } from "../../config/site";
import "./hero.css";

export default function HeroBanner() {
  return (
      <section className="hero-banner">
        <div className="hero-bg-shape" aria-hidden="true" />
        <div className="hero-bg-lines" aria-hidden="true" />
        <span className="hero-watermark" aria-hidden="true">
          LaTeX
        </span>

        <div className="hero-content">
          <div className="hero-tag">
            <i className="fa-solid fa-circle" style={{ fontSize: "0.4rem" }} aria-hidden="true"></i>
            Academic &amp; Research Services
          </div>

          <h1 className="hero-heading">
            Professional <em>LaTeX</em> &amp;
            <br />
            <em>Data Analysis</em> Services
          </h1>

          <div className="hero-divider" />

          <p className="hero-body">
            Expert LaTeX typesetting and statistical analysis for research
            papers, theses and dissertations — delivered on time.
          </p>

          <div className="hero-actions">
            <Link to="/services/data-analysis" className="btn-primary-hero">
              <i className="fa-solid fa-chart-line" aria-hidden="true"></i>
              Data Analysis
            </Link>

            <Link
              to="/services/latex-writing"
              className="btn-ghost-hero"
            >
              <i className="fa-solid fa-file-code" aria-hidden="true"></i>
              LaTeX Writing
            </Link>
          </div>

          {HERO_STATS.length > 0 && (
            <dl className="hero-stats">
              {HERO_STATS.map(({ value, label }) => (
                <div className="hero-stat" key={label}>
                  <dt className="hero-stat-label">{label}</dt>
                  <dd className="hero-stat-num m-0">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>
  );
}
