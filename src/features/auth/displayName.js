/** Best human-readable name for the signed-in user, plus avatar initials. */
export function getDisplayName(user) {
  const real = `${user?.first_name || ""} ${user?.last_name || ""}`.trim();
  const name = real || user?.username || user?.email?.split("@")[0] || "";
  const initials = real
    ? real.split(/\s+/).map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : (name[0] || "U").toUpperCase();
  return { name, firstName: user?.first_name || name, initials };
}
