import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logoutUser } from "../../features/auth/authApi";
import { SITE } from "../../config/site";
import "./nav.css";

const HASH_LINKS = [
  { label: "About", id: "about" },
  { label: "Get Quote", id: "quote" },
  { label: "How We Work", id: "how-we-work" },
];

const SERVICE_LINKS = [
  { label: "LaTeX Writing", to: "/services/latex-writing" },
  { label: "Data Analysis", to: "/services/data-analysis" },
];

export default function Nav() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);
  const isAuthenticated = Boolean(token);
  const [navOpen, setNavOpen] = useState(false);

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setNavOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    setNavOpen(false);
    await dispatch(logoutUser());
    navigate("/login");
  };

  const scrollToSection = (e, sectionId) => {
    e.preventDefault();
    setNavOpen(false);
    if (location.pathname !== "/") {
      navigate(`/#${sectionId}`);
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      }, 150);
    } else {
      navigate(`/#${sectionId}`, { replace: true });
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const isHashActive = (id) =>
    location.pathname === "/" && location.hash === `#${id}`;

  return (
    <nav className="navbar navbar-expand-xl fixed-top custom-navbar" aria-label="Main">
      <div className="container-fluid">
        <Link className="navbar-brand" to="/">
          <img src="/logo.png" alt={`${SITE.name} home`} className="logo" width="150" height="42" />
        </Link>

        <button
          type="button"
          className="navbar-toggler border-0"
          onClick={() => setNavOpen((open) => !open)}
          aria-controls="main-nav"
          aria-expanded={navOpen}
          aria-label={navOpen ? "Close menu" : "Open menu"}
        >
          <i className={`fa-solid ${navOpen ? "fa-xmark" : "fa-bars"}`} aria-hidden="true"></i>
        </button>

        <div id="main-nav" className={`collapse navbar-collapse ${navOpen ? "show" : ""}`}>
          <ul className="navbar-nav mx-auto nav-links">
            <li>
              <NavLink to="/" end className="nav-item-link">
                Home
              </NavLink>
            </li>
            {SERVICE_LINKS.map(({ label, to }) => (
              <li key={to}>
                <NavLink to={to} className="nav-item-link">
                  {label}
                </NavLink>
              </li>
            ))}
            {HASH_LINKS.map(({ label, id }) => (
              <li key={id}>
                <a
                  href={`/#${id}`}
                  className={`nav-item-link${isHashActive(id) ? " active" : ""}`}
                  onClick={(e) => scrollToSection(e, id)}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>

          <div className="nav-actions">
            {!isAuthenticated ? (
              <Link to="/login" className="nav-btn-primary">
                Sign In
              </Link>
            ) : (
              <>
                <NavLink to="/dashboard" className="nav-item-link">
                  Dashboard
                </NavLink>
                <NavLink to="/dashboard/orders" className="nav-item-link">
                  Orders
                </NavLink>
                <NavLink to="/dashboard/coupons" className="nav-item-link">
                  Coupons
                </NavLink>

                <button type="button" className="nav-btn-outline" onClick={handleLogout}>
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
