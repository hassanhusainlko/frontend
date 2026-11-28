import { Link } from "react-router-dom";
import { SITE } from "../../config/site";

const socialLinks = SITE.social.filter((s) => s.url);

export default function Footer() {
  return (
    <footer
      style={{
        background: "var(--gradient-royal)",
        borderTop: "none",
        color: "#FFFFFF",
        marginTop: "4rem",
      }}
    >
      <div className="container py-5">
        <div className="row g-4">
          {/* About */}
          <div className="col-12 col-lg-5 col-md-12">
            <h5 style={{
              color: "#FFFFFF",
              fontFamily: "var(--font-heading)",
              fontWeight: 700,
              marginBottom: "0.75rem",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}>
              About TexScript
            </h5>
            <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.88rem", lineHeight: 1.7 }}>
              We provide professional LaTeX typesetting for research papers, articles, theses and dissertations, and statistical data analysis for academic and research projects.
            </p>
            <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.88rem", lineHeight: 1.7 }}>
              Publisher-ready documents and reliable analysis — delivered on time and at a fair price.
            </p>
          </div>

          {/* Quick Links */}
          <div className="col-12 col-sm-6 col-lg-3">
            <h5 style={{
              color: "#FFFFFF",
              fontFamily: "var(--font-heading)",
              fontWeight: 700,
              marginBottom: "0.75rem",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}>
              Quick Links
            </h5>
            <ul className="list-unstyled" style={{ fontSize: "0.88rem" }}>
              {[
                { label: "Home", to: "/" },
                { label: "Request a Quote", to: "/dashboard/quote-request" },
                { label: "My Coupons", to: "/dashboard/coupons" },
                { label: "Privacy Policy", to: "/privacy-policy" },
                { label: "Refund Policy", to: "/refund-policy" },
                { label: "Terms & Conditions", to: "/terms" },
                { label: "Contact Us", to: "/contact" },
              ].map(({ label, to }) => (
                <li key={label} className="mb-2">
                  <Link to={to} className="footer-link">
                    <i className="fa-solid fa-chevron-right me-2" style={{ fontSize: "0.65rem", opacity: 0.7 }} aria-hidden="true"></i>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Follow Us */}
          <div className="col-12 col-sm-6 col-lg-4">
            {socialLinks.length > 0 && (
              <>
                <h5 style={{
                  color: "#FFFFFF",
                  fontFamily: "var(--font-heading)",
                  fontWeight: 700,
                  marginBottom: "0.75rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}>
                  Follow Us
                </h5>
                <div className="d-flex gap-3 mb-4">
                  {socialLinks.map(({ icon, label, url }) => (
                    <a
                      key={label}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="footer-social"
                    >
                      <i className={`fab ${icon}`} aria-hidden="true"></i>
                    </a>
                  ))}
                </div>
              </>
            )}

            <div style={{
              background: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(255,255,255,0.25)",
              borderRadius: "var(--radius-md)",
              padding: "1rem",
            }}>
              <p style={{ color: "#FFFFFF", fontWeight: 600, marginBottom: "0.25rem", fontSize: "0.88rem" }}>
                <i className="fa-solid fa-envelope me-2" aria-hidden="true"></i>Get in Touch
              </p>
              <p style={{ fontSize: "0.85rem", marginBottom: 0, overflowWrap: "anywhere" }}>
                <a href={`mailto:${SITE.supportEmail}`} className="footer-link">
                  {SITE.supportEmail}
                </a>
              </p>
            </div>
          </div>
        </div>

        <hr style={{ borderColor: "rgba(255,255,255,0.2)", margin: "2rem 0 1.25rem" }} />

        <div className="text-center" style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.82rem" }}>
          © {new Date().getFullYear()} {SITE.name}. All Rights Reserved.
          <span className="mx-2">|</span>
          <span style={{ color: "rgba(255,255,255,0.85)" }}>
            Professional LaTeX &amp; Data Analysis Services
          </span>
        </div>
      </div>
    </footer>
  );
}
