import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { useGetProfileQuery } from "../../profile/profileApi";
import { getDisplayName } from "../../auth/displayName";

export default function UserInfoCard() {
  const authUser = useSelector((state) => state.auth.user);
  const { data: profile, isLoading, isError, error } = useGetProfileQuery();

  // 404 → profile has never been created
  const profileNotFound = isError && error?.status === 404;
  const { name, initials } = getDisplayName(authUser);

  const links = [
    { to: "/dashboard/profile", icon: "fa-user-pen", label: profileNotFound ? "Set up profile" : "Edit profile" },
    { to: "/dashboard/orders", icon: "fa-list-check", label: "All orders" },
    { to: "/dashboard/coupons", icon: "fa-ticket", label: "My coupons" },
  ];

  return (
    <section className="panel" aria-labelledby="account-card-title">
      <div className="panel-body">
        <div className="account-card-top">
          <span className="avatar" aria-hidden="true">{initials}</span>
          <div style={{ minWidth: 0 }}>
            <h2 id="account-card-title" className="account-name m-0">{name || "Your account"}</h2>
            {authUser?.email && <div className="account-email">{authUser.email}</div>}
          </div>
        </div>

        {isLoading && (
          <div className="mt-3" role="status" aria-label="Loading profile">
            <span className="skel mb-2" style={{ width: "70%", height: 12 }} />
            <span className="skel" style={{ width: "50%", height: 12 }} />
          </div>
        )}

        {isError && !profileNotFound && (
          <p className="panel-hint mt-3 mb-0" role="alert">Couldn&apos;t load your profile details.</p>
        )}

        {profileNotFound && (
          <div className="setup-callout">
            <strong className="d-block mb-1">Finish setting up your profile</strong>
            <span className="text-royal-muted d-block mb-2">We use it for invoices and to contact you about orders.</span>
            <Link to="/dashboard/profile" className="btn-gold btn-compact">
              <i className="fa-solid fa-user-plus" aria-hidden="true"></i>Create profile
            </Link>
          </div>
        )}

        {!isLoading && !isError && profile && (
          <dl className="kv mt-3">
            {[
              ["Account type", profile.userType],
              ["Mobile", profile.mobileNumber],
              ["Country", profile.country],
            ].map(([label, value]) => (
              <div key={label} className="kv-row">
                <dt>{label}</dt>
                <dd style={{ textTransform: "capitalize" }}>{value || "—"}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <nav aria-label="Account shortcuts" style={{ borderTop: "1px solid var(--color-border-light)" }}>
        <ul className="quick-links">
          {links.map(({ to, icon, label }) => (
            <li key={to}>
              <Link to={to} className="quick-link">
                <i className={`fa-solid ${icon}`} aria-hidden="true"></i>
                {label}
                <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
