// Mirrors Order.STATUS_CHOICES in the Django backend (orders/models.py).
// One place for every status label, badge style, and accent colour.
export const ORDER_STATUS = {
  pending_quote:          { label: "Pending Quote",          badge: "badge-pending",     accent: "#D97706" },
  awaiting_token_payment: { label: "Awaiting Token Payment", badge: "badge-pending",     accent: "#D97706" },
  confirmed:              { label: "Confirmed",              badge: "badge-confirmed",   accent: "#2563EB" },
  assigned:               { label: "Assigned",               badge: "badge-confirmed",   accent: "#2563EB" },
  in_progress:            { label: "In Progress",            badge: "badge-in-progress", accent: "#7C3AED" },
  preview_submitted:      { label: "Preview Ready",          badge: "badge-in-progress", accent: "#7C3AED" },
  revision_requested:     { label: "Revision Requested",     badge: "badge-revision",    accent: "#D97706" },
  preview_approved:       { label: "Preview Approved",       badge: "badge-confirmed",   accent: "#2563EB" },
  awaiting_final_payment: { label: "Awaiting Final Payment", badge: "badge-pending",     accent: "#D97706" },
  delivered:              { label: "Delivered",              badge: "badge-delivered",   accent: "#059669" },
  cancelled:              { label: "Cancelled",              badge: "badge-cancelled",   accent: "#9CA3AF" },
};

const humanize = (value) =>
  value ? value.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "Unknown";

export const getStatusMeta = (status) =>
  ORDER_STATUS[status] || { label: humanize(status), badge: "badge-cancelled", accent: "#9CA3AF" };
