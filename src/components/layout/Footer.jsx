import { Link } from "react-router-dom";
import { SITE } from "../../config/site";
import "./footer.css";

const socialLinks = SITE.social.filter((s) => s.url);

const LINK_GROUPS = [
  {
    title: "Services",
    links: [
      { label: "LaTeX writing", to: "/services/latex-writing" },
      { label: "Data analysis", to: "/services/data-analysis" },
      { label: "Instant estimate", to: "/#quote" },
      { label: "Request a quote", to: "/dashboard/quote-request" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", to: "/#about" },
      { label: "How we work", to: "/#how-we-work" },
      { label: "Contact us", to: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy policy", to: "/privacy-policy" },
      { label: "Terms & conditions", to: "/terms" },
      { label: "Refund policy", to: "/refund-policy" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="row g-4 g-lg-5">
          {/* Brand */}
          <div className="col-12 col-lg-5">
            <Link to="/" className="footer-logo" aria-label={`${SITE.name} home`}>
              <img src="/logo.png" alt={SITE.name} width="150" height="42" loading="lazy" decoding="async" />
            </Link>
            <p className="footer-blurb">
              Professional LaTeX typesetting for research papers, theses and dissertations, and statistical
              analysis for academic and medical research — publisher-ready, on time and at a fair price.
            </p>
            <a href={`mailto:${SITE.supportEmail}`} className="footer-contact">
              <i className="fa-solid fa-envelope" aria-hidden="true"></i>
              {SITE.supportEmail}
            </a>
          </div>

          {/* Link groups */}
          {LINK_GROUPS.map(({ title, links }) => (
            <nav key={title} className="col-6 col-sm-4 col-lg" aria-labelledby={`footer-${title}`}>
              <h2 id={`footer-${title}`} className="footer-heading">{title}</h2>
              <ul className="footer-links">
                {links.map(({ label, to }) => (
                  <li key={label}>
                    <Link to={to} className="footer-link">{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="footer-bottom">
          <p className="m-0">
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
          {socialLinks.length > 0 && (
            <ul className="footer-socials" aria-label="Follow us">
              {socialLinks.map(({ icon, label, url }) => (
                <li key={label}>
                  <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in a new tab)`} className="footer-social">
                    <i className={`fab ${icon}`} aria-hidden="true"></i>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
