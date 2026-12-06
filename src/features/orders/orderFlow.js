// Client-facing view of the order lifecycle: which statuses need the client to
// act, how statuses group for filters, and where an order sits on the
// progress tracker. Status keys mirror Order.STATUS_CHOICES in the backend.
import { SERVICE_LABELS } from "../../constants/orderTypes";
import { formatINR, humanize } from "../../utils/format";

/** Disjoint groups used by the order filters and the dashboard stats. */
export const STATUS_GROUPS = [
  { key: "action", label: "Needs action", statuses: ["awaiting_token_payment", "preview_submitted", "awaiting_final_payment"] },
  {
    key: "active",
    label: "In progress",
    statuses: ["pending_quote", "confirmed", "assigned", "in_progress", "revision_requested", "preview_approved"],
  },
  { key: "delivered", label: "Delivered", statuses: ["delivered"] },
  { key: "cancelled", label: "Cancelled", statuses: ["cancelled"] },
];

const GROUP_OF = Object.fromEntries(STATUS_GROUPS.flatMap((g) => g.statuses.map((s) => [s, g.key])));

export const getStatusGroup = (status) => GROUP_OF[status] || null;
export const needsAction = (order) => GROUP_OF[order?.status] === "action";

export const SERVICE_ICON = {
  latex: "fa-file-code",
  data_analysis: "fa-chart-column",
};

export const getServiceLabel = (category) => SERVICE_LABELS[category] || humanize(category) || "Order";
export const getServiceIcon = (category) => SERVICE_ICON[category] || "fa-file-lines";

/** Steps on the order progress tracker. */
export const PROGRESS_STEPS = ["Quote", "Token payment", "Work in progress", "Preview", "Final payment", "Delivered"];

const STEP_OF = {
  pending_quote: 0,
  awaiting_token_payment: 1,
  confirmed: 2,
  assigned: 2,
  in_progress: 2,
  preview_submitted: 3,
  revision_requested: 3,
  preview_approved: 4,
  awaiting_final_payment: 4,
  delivered: PROGRESS_STEPS.length, // every step complete
};

/** 0-based index of the current step, or null when the tracker doesn't apply. */
export const getProgressStep = (status) => (status in STEP_OF ? STEP_OF[status] : null);

/**
 * What the client should know or do next. `tone` picks the card colour;
 * `cta` is the one primary action (if any). Short `label` is used in lists.
 */
export function getNextStep(order) {
  const token = formatINR(order.token_amount);
  const remaining = formatINR(order.remaining_amount);
  switch (order.status) {
    case "pending_quote":
      return {
        tone: "info", icon: "fa-hourglass-half", label: "Quote in preparation",
        title: "We're preparing your quote",
        text: "Our team is reviewing your files. The price will appear here as soon as it's ready.",
      };
    case "awaiting_token_payment":
      return {
        tone: "action", icon: "fa-coins", label: `Pay token ${token}`,
        title: "Pay the token amount to start work",
        text: `A token payment of ${token} (30% of the total) confirms your order and gets our team started.`,
        cta: order.token_amount > 0 ? { kind: "pay", type: "token", label: `Pay token ${token}` } : null,
      };
    case "confirmed":
    case "assigned":
      return {
        tone: "info", icon: "fa-user-check", label: "Being scheduled",
        title: "Payment received — your order is being scheduled",
        text: "An expert is being assigned. You'll be notified when work begins.",
      };
    case "in_progress":
      return {
        tone: "info", icon: "fa-pen-nib", label: "Work in progress",
        title: "Our team is working on your order",
        text: "We'll upload a preview for you to review once it's ready.",
        secondary: "revision",
      };
    case "preview_submitted":
      return {
        tone: "action", icon: "fa-eye", label: "Review preview",
        title: "Your preview is ready to review",
        text: "Check the preview files below, then approve it or ask for changes.",
        cta: { kind: "approve", label: "Approve preview" },
        secondary: "revision",
      };
    case "revision_requested":
      return {
        tone: "info", icon: "fa-rotate", label: "Revision in progress",
        title: "We're working on your changes",
        text: "Your revision request has been received. An updated preview will follow.",
      };
    case "preview_approved":
      return {
        tone: "info", icon: "fa-thumbs-up", label: "Preparing final files",
        title: "Preview approved",
        text: "We're preparing your final files. The balance payment will be requested next.",
      };
    case "awaiting_final_payment":
      return {
        tone: "action", icon: "fa-credit-card", label: `Pay balance ${remaining}`,
        title: "Pay the balance to unlock your final files",
        text: `Pay the remaining ${remaining} to download your final deliverables.`,
        cta: { kind: "pay", type: "final", label: `Pay final ${remaining}` },
      };
    case "delivered":
      return {
        tone: "success", icon: "fa-circle-check", label: "Delivered",
        title: "Your order has been delivered",
        text: "Your final files are ready to download below.",
      };
    case "cancelled":
      return {
        tone: "neutral", icon: "fa-ban", label: "Cancelled",
        title: "This order was cancelled",
        text: "Contact us if you think this is a mistake.",
      };
    default:
      return { tone: "neutral", icon: "fa-circle-info", label: humanize(order.status), title: humanize(order.status), text: "" };
  }
}
