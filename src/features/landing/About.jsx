import { Link } from "react-router-dom";
import about_us from "../../assets/about_us.webp";
import { SITE } from "../../config/site";

const DOCUMENT_TYPES = ["Research papers", "Articles", "Theses & dissertations", "Books & manuals"];

const WHY_US = [
  { icon: "fa-user-graduate", title: "Expert typesetters", desc: "Subject experts fluent in mathematics, symbols, notation and operators, so your document is accurate and professional." },
  { icon: "fa-clock", title: "Timely delivery", desc: "Your document is delivered in the format you need, within the agreed timeline." },
  { icon: "fa-shield-halved", title: "Confidentiality", desc: "Documents are securely divided and compiled by our core team to keep your content private." },
  { icon: "fa-lock", title: "Data security", desc: "After successful delivery, all your documents are securely erased from our systems." },
];

export default function About() {
  return (
    <section id="about" className="section-royal">
      <div className="container">
        <div className="row align-items-center g-5 mb-5">
          <div className="col-12 col-lg-7">
            <h2 className="lp-kicker">About us</h2>
            <p className="lp-text mb-3">
              At <strong style={{ color: "var(--color-text-primary)" }}>{SITE.name}</strong> we provide professional
              typesetting, specialising in LaTeX for scientific documents such as research papers, articles, theses
              and dissertations — plus statistical analysis for medical and academic research.
            </p>
            <p className="lp-text mb-4">
              LaTeX is the format reputable publishers prefer, and our expertise means your document is prepared
              efficiently and accurately.
            </p>

            <h3 className="lp-kicker">What we typeset</h3>
            <ul className="lp-tags">
              {DOCUMENT_TYPES.map((s) => (
                <li key={s}><i className="fa-solid fa-check" aria-hidden="true"></i>{s}</li>
              ))}
            </ul>
          </div>
          <div className="col-12 col-lg-5">
            <img
              src={about_us}
              width={590}
              height={398}
              loading="lazy"
              decoding="async"
              className="lp-img"
              alt="A team of professionals in business attire"
            />
          </div>
        </div>

        <div id="services">
          <header className="lp-head">
            <h2 className="lp-head-title">Why choose us?</h2>
            <p>We solve the real challenges of academic typesetting and analysis.</p>
          </header>

          <ul className="lp-features">
            {WHY_US.map(({ icon, title, desc }) => (
              <li key={title} className="lp-feature">
                <span className="lp-feature-icon" aria-hidden="true"><i className={`fa-solid ${icon}`}></i></span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </li>
            ))}
          </ul>

          <div className="lp-cta">
            <div>
              <h3>Publication-ready documents and reliable analysis.</h3>
              <p>Professional, timely and confidential — tailored to your project.</p>
            </div>
            <div className="lp-cta-actions">
              <Link to="/services/latex-writing" className="btn-gold btn-on-dark">LaTeX writing</Link>
              <Link to="/services/data-analysis" className="btn-outline-gold">Data analysis</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
