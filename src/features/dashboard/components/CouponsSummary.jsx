import { Link } from "react-router-dom";
import { useGetMyCouponsQuery } from "../../coupons/couponsApi";
import { isCouponUsable } from "../../coupons/couponUtils";
import { formatINR } from "../../../utils/format";

/** Sidebar teaser: the user's best usable coupon and a link to the rest. */
export default function CouponsSummary() {
  const { data: coupons = [], isLoading, isError } = useGetMyCouponsQuery();
  if (isLoading || isError) return null;

  const usable = coupons.filter(isCouponUsable).sort((a, b) => Number(b.discount) - Number(a.discount));
  const best = usable[0];

  return (
    <section className="panel" aria-labelledby="coupons-summary-title">
      <div className="panel-head">
        <h2 id="coupons-summary-title" className="panel-title">
          <span className="panel-title-icon" aria-hidden="true"><i className="fa-solid fa-ticket"></i></span>
          Coupons
        </h2>
        {usable.length > 0 && <span className="tag tag-success">{usable.length} available</span>}
      </div>
      <div className="panel-body">
        {best ? (
          <>
            <div className="coupon-option">
              <div style={{ minWidth: 0 }}>
                <div className="coupon-option-code">{best.code}</div>
                <div className="coupon-option-terms">
                  {Number(best.discount)}% off
                  {best.max_discount ? ` · up to ${formatINR(best.max_discount)}` : ""}
                </div>
              </div>
              <span className="tag tag-brand">Best</span>
            </div>
            <p className="panel-hint mt-2 mb-3">Apply it from any order&apos;s payment summary.</p>
          </>
        ) : (
          <p className="panel-hint mb-3">
            No coupons right now. Refer a friend to earn one.
          </p>
        )}
        <Link to="/dashboard/coupons" className="btn-text">
          View all coupons <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
        </Link>
      </div>
    </section>
  );
}
