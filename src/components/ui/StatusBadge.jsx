import { getStatusMeta } from "../../constants/orderStatus";

export default function StatusBadge({ status, size = "md", className = "" }) {
  const { label, badge } = getStatusMeta(status);
  return (
    <span className={`${badge}${size === "sm" ? " badge-sm" : ""} ${className}`.trim()}>
      {label}
    </span>
  );
}
