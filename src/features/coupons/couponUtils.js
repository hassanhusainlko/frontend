// Fields follow CouponSerializer: code, coupon_type, discount (percent),
// max_discount, minimum_order_amount, valid_from, valid_to, is_active.

/** "active" | "upcoming" | "expired" | "inactive" */
export function getCouponState(coupon, now = new Date()) {
  if (coupon.is_active === false) return "inactive";
  if (coupon.valid_to && new Date(coupon.valid_to) < now) return "expired";
  if (coupon.valid_from && new Date(coupon.valid_from) > now) return "upcoming";
  return "active";
}

export const isCouponUsable = (coupon) => getCouponState(coupon) === "active";

export const COUPON_STATE_META = {
  active: { label: "Active", className: "tag-success", icon: "fa-circle-check" },
  upcoming: { label: "Not yet valid", className: "tag-brand", icon: "fa-clock" },
  expired: { label: "Expired", className: "", icon: "fa-circle-xmark" },
  inactive: { label: "Inactive", className: "", icon: "fa-ban" },
};
