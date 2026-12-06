// Display formatters shared by the account pages. Amounts arrive from the API
// as decimal strings ("1000.00"); dates as ISO strings.

const inr0 = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const inr2 = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 });

/** "1000.00" → "₹1,000"; "999.50" → "₹999.50"; null/"" → fallback. */
export function formatINR(value, fallback = "—") {
  if (value === null || value === undefined || value === "") return fallback;
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Number.isInteger(n) ? inr0.format(n) : inr2.format(n);
}

/** ISO → "1 Nov 2026". */
export function formatDate(iso, fallback = "—") {
  if (!iso) return fallback;
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? fallback
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

/** ISO → "1 Nov 2026, 3:30 pm". */
export function formatDateTime(iso, fallback = "—") {
  if (!iso) return fallback;
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? fallback
    : d.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}

/** "word_to_latex" → "word to latex". */
export const humanize = (value) => (value ? String(value).replace(/_/g, " ") : "");
