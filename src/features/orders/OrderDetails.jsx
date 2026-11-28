import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  useGetOrderQuery,
  useGetStatusHistoryQuery,
  useRequestRevisionMutation,
  useApprovePreviewMutation,
  useUpdateOrderDetailsMutation,
  useApplyCouponMutation,
  useRemoveCouponMutation,
} from "./ordersApi";
import { useGetLatexByOrderQuery, useUpdateLatexDetailsMutation } from "./latexOrdersApi";
import { useGetDataAnalysisByOrderQuery, useUpdateDataAnalysisDetailsMutation } from "./dataAnalysisApi";
import { useGetMyCouponsQuery } from "../coupons/couponsApi";
import Modal from "../../components/ui/Modal";
import Spinner, { PageSpinner } from "../../components/ui/Spinner";
import StatusBadge from "../../components/ui/StatusBadge";
import FileUploadList from "../../components/ui/FileUploadList";
import OrderFileRow from "./OrderFileRow";
import { useFileUploads } from "../../hooks/useFileUploads";
import { getStatusMeta } from "../../constants/orderStatus";
import { DEFAULT_PRIORITY, PRIORITY_OPTIONS, getPriorityLabel } from "../../constants/orderTypes";

const FILE_TYPES = [
  { value: "client_main_file", label: "Main File" },
  { value: "client_supporting_file", label: "Supporting File" },
  { value: "client_figure", label: "Figure / Chart" },
  { value: "client_template", label: "Template" },
];

function RevisionModal({ open, onClose, onSubmit, isLoading, error }) {
  const [message, setMessage] = useState("");
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Request Revision"
      icon="fa-pen-to-square"
      footer={
        <>
          <button type="button" className="btn-outline-gold" onClick={onClose}>Cancel</button>
          <button
            type="button"
            className="btn-gold"
            disabled={isLoading || !message.trim()}
            onClick={() => onSubmit(message)}
          >
            {isLoading ? <><Spinner size="sm" className="me-2" />Sending…</> : "Submit Revision"}
          </button>
        </>
      }
    >
      {error && <div className="alert-royal-error mb-3" role="alert">{error}</div>}
      <label className="form-label-royal" htmlFor="revision-message">Revision Message</label>
      <textarea
        id="revision-message"
        className="form-control form-control-royal"
        rows={4}
        placeholder="Describe what needs to be changed…"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />
    </Modal>
  );
}

export default function OrderDetails() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [showRevisionModal, setShowRevisionModal] = useState(false);
  const [revisionError, setRevisionError] = useState("");
  const [actionError, setActionError] = useState("");

  const { data: order, isLoading, isError, refetch: refetchOrder } = useGetOrderQuery(orderId);
  const { data: history } = useGetStatusHistoryQuery(orderId);
  const { data: latexDetails } = useGetLatexByOrderQuery(orderId, {
    skip: !order || order.service_category !== "latex",
  });
  const { data: dataAnalysisDetails } = useGetDataAnalysisByOrderQuery(orderId, {
    skip: !order || order.service_category !== "data_analysis",
  });

  const [requestRevision, { isLoading: isRevising }] = useRequestRevisionMutation();
  const [approvePreview, { isLoading: isApproving }] = useApprovePreviewMutation();
  const [updateLatex, { isLoading: isSavingLatex }] = useUpdateLatexDetailsMutation();
  const [updateDataAnalysis, { isLoading: isSavingDA }] = useUpdateDataAnalysisDetailsMutation();
  const [updateOrderDetails, { isLoading: isSavingOrder }] = useUpdateOrderDetailsMutation();
  const [applyCoupon, { isLoading: isApplyingCoupon }] = useApplyCouponMutation();
  const [removeCoupon, { isLoading: isRemovingCoupon }] = useRemoveCouponMutation();
  const { data: coupons = [] } = useGetMyCouponsQuery();
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");

  // ── Unified edit mode ──
  const [editingAll, setEditingAll] = useState(false);
  const [orderForm, setOrderForm] = useState({});
  const [latexForm, setLatexForm] = useState({});
  const [daForm, setDaForm] = useState({});
  const [saveError, setSaveError] = useState("");

  // ── Upload more files ──
  const uploads = useFileUploads();
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const startEditAll = () => {
    setOrderForm({ priority: order?.priority || DEFAULT_PRIORITY });
    setLatexForm({
      conversion_type: latexDetails?.conversion_type || "",
      estimated_pages: latexDetails?.estimated_pages || "",
      journal_template: latexDetails?.journal_template || "",
      bibliography_style: latexDetails?.bibliography_style || "apa",
      figures_tables_count: latexDetails?.figures_tables_count ?? "",
      special_instructions: latexDetails?.special_instructions || "",
    });
    setDaForm({
      analysis_for: dataAnalysisDetails?.analysis_for || "",
      title: dataAnalysisDetails?.title || "",
      data_type: dataAnalysisDetails?.data_type || "",
      analysis_objective: dataAnalysisDetails?.analysis_objective || "",
      charts_required: dataAnalysisDetails?.charts_required || "yes",
      report_format: dataAnalysisDetails?.report_format || "pdf",
      additional_notes: dataAnalysisDetails?.additional_notes || "",
      introduction: dataAnalysisDetails?.introduction || false,
      review_of_literature: dataAnalysisDetails?.review_of_literature || false,
      managing_references: dataAnalysisDetails?.managing_references || false,
    });
    setSaveError("");
    setEditingAll(true);
  };

  const saveAll = async () => {
    setSaveError("");
    try {
      await updateOrderDetails({ id: orderId, priority: orderForm.priority }).unwrap();
      if (order.service_category === "data_analysis" && dataAnalysisDetails)
        await updateDataAnalysis({ id: dataAnalysisDetails.id, ...daForm }).unwrap();
      if (order.service_category === "latex" && latexDetails)
        await updateLatex({ id: latexDetails.id, ...latexForm }).unwrap();
      setEditingAll(false);
    } catch (err) {
      setSaveError(err?.data?.detail || err?.data?.message || "Failed to save.");
    }
  };

  const isSavingAll = isSavingOrder || isSavingLatex || isSavingDA;

  const apiError = (err, fallback) => err?.data?.detail || err?.data?.message || fallback;

  const openRevisionModal = () => {
    setRevisionError("");
    setShowRevisionModal(true);
  };

  const handleRevisionSubmit = async (message) => {
    setRevisionError("");
    try {
      await requestRevision({ orderId, message }).unwrap();
      setShowRevisionModal(false);
    } catch (err) {
      setRevisionError(apiError(err, "Couldn't send your revision request. Please try again."));
    }
  };

  const handleApprovePreview = async () => {
    setActionError("");
    try {
      await approvePreview(orderId).unwrap();
    } catch (err) {
      setActionError(apiError(err, "Couldn't approve the preview. Please try again."));
    }
  };

  const handleApplyCoupon = async (code) => {
    setCouponError("");
    setCouponSuccess("");
    try {
      await applyCoupon({ orderId, code }).unwrap();
      setCouponSuccess(`Coupon "${code}" applied successfully.`);
      refetchOrder();
    } catch (err) {
      setCouponError(err?.data?.detail || err?.data?.message || "Failed to apply coupon.");
    }
  };

  const handleRemoveCoupon = async () => {
    setCouponError("");
    setCouponSuccess("");
    try {
      await removeCoupon(orderId).unwrap();
      setCouponSuccess("Coupon removed.");
      refetchOrder();
    } catch (err) {
      setCouponError(err?.data?.detail || err?.data?.message || "Failed to remove coupon.");
    }
  };

  const submitUploads = async (e) => {
    e.preventDefault();
    setUploadError("");
    setUploadSuccess(false);
    if (uploads.selectedCount === 0) {
      setUploadError("Please select at least one file.");
      return;
    }
    try {
      await uploads.uploadAll(orderId);
      setUploadSuccess(true);
      uploads.reset();
      refetchOrder();
    } catch (err) {
      setUploadError(err.message);
    }
  };

  if (isLoading) {
    return (
      <PageSpinner label="Loading order…" />
    );
  }

  if (isError || !order) {
    return (
      <div className="page-shell"><div className="container">
        <div className="alert-royal-error" role="alert">
          Failed to load order. It may not exist or you may not have access.
        </div>
      </div></div>
    );
  }

  const status = order.status || "pending_quote";

  return (
    <div className="page-shell">
    <div className="container">
      <RevisionModal
        open={showRevisionModal}
        onClose={() => setShowRevisionModal(false)}
        onSubmit={handleRevisionSubmit}
        isLoading={isRevising}
        error={revisionError}
      />

      <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
        <h1 className="page-title">
          <i className="fa-solid fa-file-lines me-2" aria-hidden="true"></i>Order #{order.id}
        </h1>
        <button className="btn-outline-gold" style={{ fontSize: "0.85rem" }}
          onClick={() => navigate("/dashboard/orders")}>
          <i className="fa-solid fa-arrow-left me-2"></i>All Orders
        </button>
      </div>

      <div className="row g-4">
        {/* ─── Left: Order Meta ─── */}
        <div className="col-12 col-md-4">
          <div className="card-royal p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h6 style={{ color: "var(--color-text-primary)", fontWeight: 700, margin: 0 }}>
                <i className="fa-solid fa-circle-info me-2" style={{ color: "var(--color-crimson)" }}></i>Order Details
              </h6>
            </div>

            {saveError && editingAll && (
              <div className="alert-royal-error mb-3" role="alert" style={{ fontSize: "0.83rem" }}>{saveError}</div>
            )}

            <div style={{ fontSize: "0.88rem" }}>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-royal-muted">Order ID</span>
                <span style={{ color: "var(--color-text-primary)", fontWeight: 600 }}>#{order.id}</span>
              </div>

              <div className="d-flex justify-content-between mb-2">
                <span className="text-royal-muted">Service</span>
                <span style={{ color: "var(--color-text-primary)", textTransform: "capitalize" }}>
                  {order.service_category?.replace(/_/g, " ")}
                </span>
              </div>

              {editingAll ? (
                <div className="mb-3">
                  <label className="form-label-royal" htmlFor="order-priority">Priority</label>
                  <select id="order-priority" className="form-select form-select-royal" value={orderForm.priority}
                    onChange={(e) => setOrderForm((f) => ({ ...f, priority: e.target.value }))}>
                    {PRIORITY_OPTIONS.map((p) => (
                      <option key={p.value} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-royal-muted">Priority</span>
                  <span style={{ color: "var(--color-text-primary)", textTransform: "capitalize" }}>
                    {order.priority === "urgent"
                      ? <span style={{ color: "var(--color-crimson)" }}><i className="fa-solid fa-bolt me-1"></i>Urgent</span>
                      : getPriorityLabel(order.priority)}
                  </span>
                </div>
              )}

              <div className="d-flex justify-content-between mb-3">
                <span className="text-royal-muted">Status</span>
                <StatusBadge status={status} />
              </div>

              {order.subtotal != null && (
                <>
                  <hr style={{ borderColor: "var(--color-border)" }} />
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-royal-muted">Subtotal</span>
                    <span style={{ color: "var(--color-text-primary)" }}>₹{order.subtotal}</span>
                  </div>
                  {order.discount_amount > 0 && (
                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-royal-muted">Discount</span>
                      <span style={{ color: "var(--color-success)" }}>-₹{order.discount_amount}</span>
                    </div>
                  )}
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-royal-muted">Total</span>
                    <span style={{ color: "var(--color-crimson)", fontWeight: 700 }}>₹{order.total}</span>
                  </div>
                  {order.token_amount > 0 && (
                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-royal-muted">Token (30%)</span>
                      <span style={{ color: "var(--color-text-primary)" }}>₹{order.token_amount}</span>
                    </div>
                  )}
                  {order.remaining_amount > 0 && (
                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-royal-muted">Remaining (70%)</span>
                      <span style={{ color: "var(--color-text-primary)" }}>₹{order.remaining_amount}</span>
                    </div>
                  )}
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-royal-muted">Payment</span>
                    <span style={{ color: order.payment_status === "paid" ? "var(--color-success)" : "var(--color-crimson)", textTransform: "capitalize" }}>
                      {order.payment_status || "unpaid"}
                    </span>
                  </div>
                </>
              )}

              {order.assigned_to && (
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-royal-muted">Assigned To</span>
                  <span style={{ color: "var(--color-text-primary)" }}>#{order.assigned_to}</span>
                </div>
              )}

              {order.applied_coupon && (
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="text-royal-muted">Coupon</span>
                  <div className="d-flex align-items-center gap-2">
                    <span style={{ color: "var(--color-success)", fontWeight: 600 }}>Applied</span>
                    <button className="btn-outline-gold" style={{ fontSize: "0.7rem", padding: "0.15rem 0.5rem" }}
                      disabled={isRemovingCoupon} onClick={handleRemoveCoupon}>
                      {isRemovingCoupon ? <Spinner size="sm" /> : <><i className="fa-solid fa-times me-1"></i>Remove</>}
                    </button>
                  </div>
                </div>
              )}

              {couponError && <div className="alert-royal-error mb-2" role="alert" style={{ fontSize: "0.78rem" }}>{couponError}</div>}
              {couponSuccess && <div className="alert-royal-success mb-2" style={{ fontSize: "0.78rem" }}>{couponSuccess}</div>}

              {order.subtotal != null && !order.applied_coupon && coupons.length > 0 && (
                <>
                  <hr style={{ borderColor: "var(--color-border)" }} />
                  <div style={{ fontSize: "0.82rem", color: "var(--color-text-muted)", marginBottom: "0.5rem" }}>
                    <i className="fa-solid fa-tag me-1" style={{ color: "var(--color-crimson)" }}></i>Available Coupons
                  </div>
                  <div className="d-flex flex-column gap-2">
                    {coupons.map((c) => (
                      <div key={c.id} style={{ padding: "0.5rem 0.65rem", borderRadius: "var(--radius-md)", background: "var(--color-bg-input)", fontSize: "0.82rem" }}>
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <span style={{ color: "var(--color-crimson)", fontWeight: 700, fontFamily: "monospace" }}>{c.code}</span>
                          <button className="btn-gold" style={{ fontSize: "0.72rem", padding: "0.2rem 0.6rem" }}
                            disabled={isApplyingCoupon} onClick={() => handleApplyCoupon(c.code)}>
                            {isApplyingCoupon ? <Spinner size="sm" /> : "Apply"}
                          </button>
                        </div>
                        <div style={{ color: "var(--color-text-muted)", fontSize: "0.75rem" }}>
                          {c.discount}% off{c.max_discount ? ` (max ₹${c.max_discount})` : ""}
                          {c.minimum_order_amount > 0 ? ` · Min order ₹${c.minimum_order_amount}` : ""}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <hr style={{ borderColor: "var(--color-border)" }} />
              <div className="d-flex justify-content-between mb-2">
                <span className="text-royal-muted">Created</span>
                <span style={{ color: "var(--color-text-primary)", fontSize: "0.8rem" }}>
                  {order.created_at ? new Date(order.created_at).toLocaleString() : "—"}
                </span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-royal-muted">Updated</span>
                <span style={{ color: "var(--color-text-primary)", fontSize: "0.8rem" }}>
                  {order.updated_at ? new Date(order.updated_at).toLocaleString() : "—"}
                </span>
              </div>

              {editingAll && (
                <div className="d-flex gap-2 mt-3">
                  <button className="btn-gold" onClick={saveAll} disabled={isSavingAll}>
                    {isSavingAll
                      ? <><Spinner size="sm" className="me-2" />Saving…</>
                      : <><i className="fa-solid fa-floppy-disk me-2"></i>Update Order</>}
                  </button>
                  <button className="btn-outline-gold" onClick={() => setEditingAll(false)}>Cancel</button>
                </div>
              )}

              {!editingAll && (
                <>
                  <hr style={{ borderColor: "var(--color-border)" }} />
                  <div className="d-flex flex-column gap-2">
                    {order.is_editable_by_client && (
                      <button className="btn-outline-gold w-100" onClick={startEditAll}>
                        <i className="fa-solid fa-pen me-2"></i>Update Order
                      </button>
                    )}
                    {status === "awaiting_token_payment" && order.token_amount > 0 && (
                      <button className="btn-gold w-100"
                        onClick={() => navigate(`/dashboard/payment/${orderId}?type=token`)}>
                        <i className="fa-solid fa-coins me-2"></i>Pay Token (₹{order.token_amount})
                      </button>
                    )}
                    {status === "awaiting_final_payment" && (
                      <button className="btn-gold w-100"
                        onClick={() => navigate(`/dashboard/payment/${orderId}?type=final`)}>
                        <i className="fa-solid fa-credit-card me-2"></i>Pay Final (₹{order.remaining_amount})
                      </button>
                    )}
                    {actionError && (
                      <div className="alert-royal-error" role="alert" style={{ fontSize: "0.83rem" }}>{actionError}</div>
                    )}
                    {status === "preview_submitted" && (
                      <>
                        <button className="btn-gold w-100" onClick={handleApprovePreview} disabled={isApproving}>
                          {isApproving ? <><Spinner size="sm" className="me-2" />Approving…</> : <><i className="fa-solid fa-check me-2"></i>Approve Preview</>}
                        </button>
                        <button className="btn-outline-gold w-100" onClick={openRevisionModal}>
                          <i className="fa-solid fa-rotate-left me-2"></i>Request Revision
                        </button>
                      </>
                    )}
                    {status === "in_progress" && (
                      <button className="btn-outline-gold w-100" onClick={openRevisionModal}>
                        <i className="fa-solid fa-rotate-left me-2"></i>Request Revision
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ─── Right: Timeline + Details ─── */}
        <div className="col-12 col-md-8">
          {/* Status Timeline */}
          <div className="card-royal p-4 mb-4">
            <h6 style={{ color: "var(--color-text-primary)", fontWeight: 700, marginBottom: "0.75rem" }}>
              <i className="fa-solid fa-timeline me-2" style={{ color: "var(--color-crimson)" }}></i>Status History
            </h6>
            {history && history.length > 0 ? (
              <div className="timeline">
                {[...history].reverse().map((item, idx) => (
                  <div key={idx} className="timeline-item">
                    <div className={`timeline-dot ${idx === 0 ? "latest" : ""}`}></div>
                    <div style={{ fontSize: "0.88rem" }}>
                      <span style={{ color: "var(--color-text-primary)", fontWeight: 600 }}>
                        {getStatusMeta(item.status).label}
                      </span>
                      {item.created_at && (
                        <span className="text-royal-muted ms-2" style={{ fontSize: "0.78rem" }}>
                          {new Date(item.created_at).toLocaleString()}
                        </span>
                      )}
                      {item.note && (
                        <p className="text-royal-muted mb-0 mt-1" style={{ fontSize: "0.8rem" }}>{item.note}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-royal-muted" style={{ fontSize: "0.88rem" }}>No status history yet.</p>
            )}
          </div>

          {/* LaTeX Details */}
          {latexDetails && (
            <div className="card-royal p-4 mb-4">
              <h6 style={{ color: "var(--color-text-primary)", fontWeight: 700, marginBottom: "0.75rem" }}>
                <i className="fa-solid fa-file-code me-2" style={{ color: "var(--color-crimson)" }}></i>LaTeX Details
              </h6>

              {editingAll ? (
                <div style={{ fontSize: "0.88rem" }}>
                  <div className="row g-3 mb-3">
                    <div className="col-sm-6">
                      <label className="form-label-royal" htmlFor="order-conversion-type">Conversion Type</label>
                      <select id="order-conversion-type" className="form-select form-select-royal" value={latexForm.conversion_type}
                        onChange={(e) => setLatexForm((f) => ({ ...f, conversion_type: e.target.value }))}>
                        <option value="word_to_latex">Word → LaTeX</option>
                        <option value="pdf_to_latex">PDF → LaTeX</option>
                        <option value="editable_pdf_to_latex">Editable PDF → LaTeX</option>
                        <option value="latex_editing">LaTeX Editing</option>
                      </select>
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label-royal" htmlFor="order-bibliography-style">Bibliography Style</label>
                      <select id="order-bibliography-style" className="form-select form-select-royal" value={latexForm.bibliography_style}
                        onChange={(e) => setLatexForm((f) => ({ ...f, bibliography_style: e.target.value }))}>
                        <option value="apa">APA</option>
                        <option value="ieee">IEEE</option>
                        <option value="harvard">Harvard</option>
                        <option value="chicago">Chicago</option>
                        <option value="bibtex">BibTeX</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label-royal" htmlFor="order-estimated-pages">Estimated Pages</label>
                      <input id="order-estimated-pages" type="number" min="1" className="form-control form-control-royal"
                        value={latexForm.estimated_pages}
                        onChange={(e) => setLatexForm((f) => ({ ...f, estimated_pages: e.target.value }))} />
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label-royal" htmlFor="order-figures-tables">Figures / Tables</label>
                      <input id="order-figures-tables" type="number" min="0" className="form-control form-control-royal"
                        value={latexForm.figures_tables_count}
                        onChange={(e) => setLatexForm((f) => ({ ...f, figures_tables_count: e.target.value }))} />
                    </div>
                    <div className="col-12">
                      <label className="form-label-royal" htmlFor="order-journal-template">Journal Template</label>
                      <input id="order-journal-template" type="text" className="form-control form-control-royal"
                        placeholder="e.g. IEEE, Springer"
                        value={latexForm.journal_template}
                        onChange={(e) => setLatexForm((f) => ({ ...f, journal_template: e.target.value }))} />
                    </div>
                    <div className="col-12">
                      <label className="form-label-royal" htmlFor="order-special-instructions">Special Instructions</label>
                      <textarea id="order-special-instructions" className="form-control form-control-royal" rows={2}
                        value={latexForm.special_instructions}
                        onChange={(e) => setLatexForm((f) => ({ ...f, special_instructions: e.target.value }))} />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="row g-2" style={{ fontSize: "0.88rem" }}>
                  {[
                    ["Conversion Type", latexDetails.conversion_type?.replace(/_/g, " ")],
                    ["Estimated Pages", latexDetails.estimated_pages],
                    ["Journal Template", latexDetails.journal_template || "—"],
                    ["Bibliography Style", latexDetails.bibliography_style],
                    ["Figures / Tables", latexDetails.figures_tables_count ?? "—"],
                  ].map(([label, value]) => (
                    <div key={label} className="col-6 col-md-4">
                      <div className="text-royal-muted">{label}</div>
                      <div style={{ color: "var(--color-text-primary)", textTransform: "capitalize" }}>{value}</div>
                    </div>
                  ))}
                  {latexDetails.special_instructions && (
                    <div className="col-12 mt-2">
                      <div className="text-royal-muted">Special Instructions</div>
                      <div style={{ color: "var(--color-text-primary)" }}>{latexDetails.special_instructions}</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Data Analysis Details */}
          {dataAnalysisDetails && (
            <div className="card-royal p-4 mb-4">
              <h6 style={{ color: "var(--color-text-primary)", fontWeight: 700, marginBottom: "0.75rem" }}>
                <i className="fa-solid fa-chart-bar me-2" style={{ color: "var(--color-crimson)" }}></i>Data Analysis Details
              </h6>

              {editingAll ? (
                <div style={{ fontSize: "0.88rem" }}>
                  <div className="row g-3 mb-3">
                    <div className="col-sm-6">
                      <label className="form-label-royal" htmlFor="order-analysis-for">Analysis For</label>
                      <select id="order-analysis-for" className="form-select form-select-royal" value={daForm.analysis_for}
                        onChange={(e) => setDaForm((f) => ({ ...f, analysis_for: e.target.value }))}>
                        <option value="">Select purpose</option>
                        <option value="research_article">Research Article</option>
                        <option value="pg_dissertation">PG Dissertation</option>
                        <option value="phd_thesis">PhD Thesis</option>
                      </select>
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label-royal" htmlFor="order-data-type">Data Type</label>
                      <select id="order-data-type" className="form-select form-select-royal" value={daForm.data_type}
                        onChange={(e) => setDaForm((f) => ({ ...f, data_type: e.target.value }))}>
                        <option value="excel">Excel</option>
                        <option value="csv">CSV</option>
                        <option value="sql">SQL</option>
                        <option value="spss">SPSS</option>
                        <option value="stata">Stata</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="col-12">
                      <label className="form-label-royal" htmlFor="order-title">Title</label>
                      <input id="order-title" type="text" className="form-control form-control-royal"
                        value={daForm.title}
                        onChange={(e) => setDaForm((f) => ({ ...f, title: e.target.value }))} />
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label-royal" htmlFor="order-charts-required">Charts Required?</label>
                      <select id="order-charts-required" className="form-select form-select-royal" value={daForm.charts_required}
                        onChange={(e) => setDaForm((f) => ({ ...f, charts_required: e.target.value }))}>
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label-royal" htmlFor="order-report-format">Report Format</label>
                      <select id="order-report-format" className="form-select form-select-royal" value={daForm.report_format}
                        onChange={(e) => setDaForm((f) => ({ ...f, report_format: e.target.value }))}>
                        <option value="pdf">PDF</option>
                        <option value="docx">Word (DOCX)</option>
                        <option value="latex">LaTeX</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <fieldset className="col-12">
                      <legend className="form-label-royal d-block mb-2">Chapters Required</legend>
                      <div className="d-flex flex-column gap-2">
                        {[
                          { key: "introduction", label: "Introduction" },
                          { key: "review_of_literature", label: "Review of Literature" },
                          { key: "managing_references", label: "Managing References" },
                        ].map(({ key, label }) => (
                          <label key={key} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", color: "var(--color-text-primary)" }}>
                            <input type="checkbox" checked={daForm[key]}
                              onChange={(e) => setDaForm((f) => ({ ...f, [key]: e.target.checked }))}
                              style={{ accentColor: "var(--color-crimson)", width: 16, height: 16 }} />
                            {label}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <div className="col-12">
                      <label className="form-label-royal" htmlFor="order-analysis-objective">Analysis Objective</label>
                      <textarea id="order-analysis-objective" className="form-control form-control-royal" rows={3}
                        value={daForm.analysis_objective}
                        onChange={(e) => setDaForm((f) => ({ ...f, analysis_objective: e.target.value }))} />
                    </div>
                    <div className="col-12">
                      <label className="form-label-royal" htmlFor="order-additional-notes">Additional Notes</label>
                      <textarea id="order-additional-notes" className="form-control form-control-royal" rows={2}
                        value={daForm.additional_notes}
                        onChange={(e) => setDaForm((f) => ({ ...f, additional_notes: e.target.value }))} />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="row g-2" style={{ fontSize: "0.88rem" }}>
                  {[
                    ["Analysis For", dataAnalysisDetails.analysis_for?.replace(/_/g, " ")],
                    ["Data Type", dataAnalysisDetails.data_type],
                    ["Charts Required", dataAnalysisDetails.charts_required],
                    ["Report Format", dataAnalysisDetails.report_format],
                  ].map(([label, value]) => (
                    <div key={label} className="col-6 col-md-4">
                      <div className="text-royal-muted">{label}</div>
                      <div style={{ color: "var(--color-text-primary)", textTransform: "capitalize" }}>{value || "—"}</div>
                    </div>
                  ))}
                  {dataAnalysisDetails.title && (
                    <div className="col-12 mt-2">
                      <div className="text-royal-muted">Title</div>
                      <div style={{ color: "var(--color-text-primary)" }}>{dataAnalysisDetails.title}</div>
                    </div>
                  )}
                  {(dataAnalysisDetails.introduction || dataAnalysisDetails.review_of_literature || dataAnalysisDetails.managing_references) && (
                    <div className="col-12 mt-2">
                      <div className="text-royal-muted mb-1">Chapters Required</div>
                      <div className="d-flex flex-wrap gap-2">
                        {dataAnalysisDetails.introduction && <span className="badge-confirmed">Introduction</span>}
                        {dataAnalysisDetails.review_of_literature && <span className="badge-confirmed">Review of Literature</span>}
                        {dataAnalysisDetails.managing_references && <span className="badge-confirmed">Managing References</span>}
                      </div>
                    </div>
                  )}
                  {dataAnalysisDetails.analysis_objective && (
                    <div className="col-12 mt-2">
                      <div className="text-royal-muted">Analysis Objective</div>
                      <div style={{ color: "var(--color-text-primary)" }}>{dataAnalysisDetails.analysis_objective}</div>
                    </div>
                  )}
                  {dataAnalysisDetails.additional_notes && (
                    <div className="col-12 mt-2">
                      <div className="text-royal-muted">Additional Notes</div>
                      <div style={{ color: "var(--color-text-primary)" }}>{dataAnalysisDetails.additional_notes}</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ─── Uploaded Files ─── */}
          {order.files && order.files.length > 0 && (
            <div className="card-royal p-4 mb-4">
              <h6 style={{ color: "var(--color-text-primary)", fontWeight: 700, marginBottom: "0.75rem" }}>
                <i className="fa-solid fa-paperclip me-2" style={{ color: "var(--color-crimson)" }}></i>Uploaded Files
              </h6>
              <div className="d-flex flex-column gap-2">
                {order.files.map((f) => (
                  <OrderFileRow key={f.id} file={f} orderId={order.id} />
                ))}
              </div>
            </div>
          )}

          {/* ─── Upload More Files ─── */}
          <div className="card-royal p-4">
            <h6 style={{ color: "var(--color-text-primary)", fontWeight: 700, marginBottom: "0.75rem" }}>
              <i className="fa-solid fa-upload me-2" style={{ color: "var(--color-crimson)" }}></i>Upload Files
            </h6>

            {uploadError && <div className="alert-royal-error mb-3" role="alert" style={{ fontSize: "0.83rem" }}>{uploadError}</div>}
            {uploadSuccess && <div className="alert-royal-success mb-3" role="status" style={{ fontSize: "0.83rem" }}><i className="fa-solid fa-check me-2" aria-hidden="true"></i>Files uploaded successfully.</div>}

            <form onSubmit={submitUploads}>
              <FileUploadList uploads={uploads} fileTypes={FILE_TYPES} idPrefix="order-upload" />

              <button type="submit" className="btn-gold" disabled={uploads.isUploading}>
                {uploads.isUploading
                  ? <><Spinner size="sm" className="me-2" />Uploading…</>
                  : <><i className="fa-solid fa-cloud-arrow-up me-2" aria-hidden="true"></i>Upload Files</>}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
