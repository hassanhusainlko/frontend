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
import { useUpdateLatexDetailsMutation } from "./latexOrdersApi";
import { useGetDataAnalysisByOrderQuery, useUpdateDataAnalysisDetailsMutation } from "./dataAnalysisApi";
import { useGetMyCouponsQuery } from "../coupons/couponsApi";
import Modal from "../../components/ui/Modal";
import Spinner, { PageSpinner } from "../../components/ui/Spinner";
import StatusBadge from "../../components/ui/StatusBadge";
import FileUploadList from "../../components/ui/FileUploadList";
import PageHeader from "../../components/ui/PageHeader";
import OrderFileRow from "./OrderFileRow";
import OrderProgress from "./OrderProgress";
import PaymentSummary from "./PaymentSummary";
import { LatexDetailsPanel, DataAnalysisDetailsPanel } from "./ServiceDetails";
import { useFileUploads } from "../../hooks/useFileUploads";
import { getStatusMeta } from "../../constants/orderStatus";
import { DEFAULT_PRIORITY, PRIORITY_OPTIONS, getPriorityLabel } from "../../constants/orderTypes";
import { getNextStep, getProgressStep, getServiceIcon, getServiceLabel } from "./orderFlow";
import { formatDate, formatDateTime } from "../../utils/format";

const FILE_TYPES = [
  { value: "client_main_file", label: "Main File" },
  { value: "client_supporting_file", label: "Supporting File" },
  { value: "client_figure", label: "Figure / Chart" },
  { value: "client_template", label: "Template" },
];

const CRUMBS = [
  { label: "Dashboard", to: "/dashboard" },
  { label: "Orders", to: "/dashboard/orders" },
];

const apiError = (err, fallback) => err?.data?.detail || err?.data?.message || fallback;

function RevisionModal({ open, onClose, onSubmit, isLoading, error }) {
  const [message, setMessage] = useState("");
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Request a revision"
      icon="fa-pen-to-square"
      footer={
        <>
          <button type="button" className="btn-outline-gold btn-compact" onClick={onClose}>Cancel</button>
          <button
            type="button"
            className="btn-gold btn-compact"
            disabled={isLoading || !message.trim()}
            onClick={() => onSubmit(message)}
          >
            {isLoading ? <><Spinner size="sm" />Sending…</> : "Send request"}
          </button>
        </>
      }
    >
      {error && <div className="alert-royal-error mb-3" role="alert">{error}</div>}
      <label className="form-label-royal" htmlFor="revision-message">What should we change?</label>
      <textarea
        id="revision-message"
        className="form-control form-control-royal"
        rows={5}
        placeholder="Be as specific as you can, e.g. page numbers, sections, or figures."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />
    </Modal>
  );
}

/** Status-driven "what happens next" strip with the page's primary action. */
function NextStep({ order, standalone, onPay, onApprove, isApproving, onRevision, error }) {
  const step = getNextStep(order);
  const { cta, secondary } = step;
  return (
    <div className={`next-step tone-${step.tone}${standalone ? " standalone" : ""}`}>
      <span className="next-step-icon" aria-hidden="true"><i className={`fa-solid ${step.icon}`}></i></span>
      <div className="next-step-text">
        <div className="next-step-eyebrow">{step.tone === "action" ? "Action needed" : "Next step"}</div>
        <h2 className="next-step-title">{step.title}</h2>
        {step.text && <p className="next-step-desc">{step.text}</p>}
      </div>
      {(cta || secondary) && (
        <div className="next-step-actions">
          {secondary === "revision" && (
            <button type="button" className="btn-outline-gold btn-compact" onClick={onRevision}>
              <i className="fa-solid fa-rotate-left" aria-hidden="true"></i>Request revision
            </button>
          )}
          {cta?.kind === "pay" && (
            <button type="button" className="btn-gold btn-compact" onClick={() => onPay(cta.type)}>
              <i className="fa-solid fa-lock" aria-hidden="true"></i>{cta.label}
            </button>
          )}
          {cta?.kind === "approve" && (
            <button type="button" className="btn-gold btn-compact" onClick={onApprove} disabled={isApproving}>
              {isApproving
                ? <><Spinner size="sm" />Approving…</>
                : <><i className="fa-solid fa-check" aria-hidden="true"></i>{cta.label}</>}
            </button>
          )}
        </div>
      )}
      {error && <div className="alert-royal-error next-step-error mb-0" role="alert" style={{ fontSize: "0.85rem" }}>{error}</div>}
    </div>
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
  // GET /orders/latex/by-order/{id}/ is not implemented on the backend, so it is not called.
  const latexDetails = null;
  const { data: dataAnalysisDetails } = useGetDataAnalysisByOrderQuery(orderId, {
    skip: !order || order.service_category !== "data_analysis",
  });

  const [requestRevision, { isLoading: isRevising }] = useRequestRevisionMutation();
  const [approvePreview, { isLoading: isApproving }] = useApprovePreviewMutation();
  const [updateLatex, { isLoading: isSavingLatex }] = useUpdateLatexDetailsMutation();
  const [updateDataAnalysis, { isLoading: isSavingDA }] = useUpdateDataAnalysisDetailsMutation();
  const [updateOrderDetails, { isLoading: isSavingOrder }] = useUpdateOrderDetailsMutation();
  const [applyCoupon] = useApplyCouponMutation();
  const [removeCoupon, { isLoading: isRemovingCoupon }] = useRemoveCouponMutation();
  const { data: coupons = [] } = useGetMyCouponsQuery();
  const [applyingCode, setApplyingCode] = useState(null);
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
    setUploadError("");
    setUploadSuccess(false);
    setEditingAll(true);
  };

  // Leaving edit mode also discards any files picked but not uploaded.
  const exitEdit = () => {
    setEditingAll(false);
    uploads.reset();
    setUploadError("");
    setUploadSuccess(false);
  };

  const saveAll = async () => {
    setSaveError("");
    try {
      await updateOrderDetails({ id: orderId, priority: orderForm.priority }).unwrap();
      if (order.service_category === "data_analysis" && dataAnalysisDetails)
        await updateDataAnalysis({ id: dataAnalysisDetails.id, ...daForm }).unwrap();
      if (order.service_category === "latex" && latexDetails)
        await updateLatex({ id: latexDetails.id, ...latexForm }).unwrap();
      // Files chosen but not yet uploaded go up with the save, so they aren't silently lost.
      if (uploads.selectedCount > 0) {
        await uploads.uploadAll(orderId);
        refetchOrder();
      }
      exitEdit();
    } catch (err) {
      // RTK Query errors carry `data`; upload errors are plain Errors with a message.
      setSaveError(err?.data ? apiError(err, "Couldn't save your changes.") : err?.message || "Couldn't save your changes. Please try again.");
    }
  };

  const isSavingAll = isSavingOrder || isSavingLatex || isSavingDA || uploads.isUploading;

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
    setApplyingCode(code);
    try {
      await applyCoupon({ orderId, code }).unwrap();
      setCouponSuccess(`Coupon ${code} applied.`);
      refetchOrder();
    } catch (err) {
      setCouponError(apiError(err, "Couldn't apply that coupon."));
    } finally {
      setApplyingCode(null);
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
      setCouponError(apiError(err, "Couldn't remove the coupon."));
    }
  };

  const submitUploads = async (e) => {
    e.preventDefault();
    setUploadError("");
    setUploadSuccess(false);
    if (uploads.selectedCount === 0) {
      setUploadError("Choose at least one file to upload.");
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

  if (isLoading) return <PageSpinner label="Loading order…" />;

  if (isError || !order) {
    return (
      <div className="page-shell">
        <div className="container">
          <PageHeader title={`Order #${orderId}`} crumbs={[...CRUMBS, { label: `Order #${orderId}` }]} />
          <div className="panel empty-state" role="alert">
            <div className="empty-state-icon" style={{ background: "var(--color-error-bg)", color: "#B91C1C" }} aria-hidden="true">
              <i className="fa-solid fa-triangle-exclamation"></i>
            </div>
            <h2>We couldn&apos;t load this order</h2>
            <p>It may not exist, or you may not have access to it.</p>
            <div className="empty-state-actions">
              <button type="button" className="btn-outline-gold btn-compact" onClick={refetchOrder}>
                <i className="fa-solid fa-rotate-right" aria-hidden="true"></i>Try again
              </button>
              <button type="button" className="btn-gold btn-compact" onClick={() => navigate("/dashboard/orders")}>
                Back to orders
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const status = order.status || "pending_quote";
  const progressStep = getProgressStep(status);
  const files = order.files || [];
  const nextStepProps = {
    order: { ...order, status },
    onPay: (type) => navigate(`/dashboard/payment/${orderId}?type=${type}`),
    onApprove: handleApprovePreview,
    isApproving,
    onRevision: openRevisionModal,
    error: actionError,
  };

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

        <PageHeader
          title={`Order #${order.id}`}
          crumbs={[...CRUMBS, { label: `Order #${order.id}` }]}
          meta={
            <>
              <StatusBadge status={status} />
              <span className="d-inline-flex align-items-center gap-2">
                <i className={`fa-solid ${getServiceIcon(order.service_category)}`} aria-hidden="true"></i>
                {getServiceLabel(order.service_category)}
              </span>
              {order.priority === "urgent" && (
                <span className="tag tag-urgent"><i className="fa-solid fa-bolt" aria-hidden="true"></i>Urgent</span>
              )}
              {order.created_at && (
                <>
                  <span className="pg-meta-sep" aria-hidden="true">•</span>
                  <span>Placed {formatDate(order.created_at)}</span>
                </>
              )}
            </>
          }
          actions={
            order.is_editable_by_client && !editingAll && (
              <button type="button" className="btn-outline-gold btn-compact" onClick={startEditAll}>
                <i className="fa-solid fa-pen" aria-hidden="true"></i>Edit order
              </button>
            )
          }
        />

        {editingAll && (
          <div className="edit-bar" role="region" aria-label="Editing order">
            <span className="edit-bar-text">
              <i className="fa-solid fa-pen-to-square" aria-hidden="true"></i>
              You&apos;re editing this order
            </span>
            <div className="d-flex gap-2">
              <button type="button" className="btn-outline-gold btn-compact" onClick={exitEdit} disabled={isSavingAll}>
                Cancel
              </button>
              <button type="button" className="btn-gold btn-compact" onClick={saveAll} disabled={isSavingAll}>
                {isSavingAll
                  ? <><Spinner size="sm" />Saving…</>
                  : <><i className="fa-solid fa-floppy-disk" aria-hidden="true"></i>Save changes</>}
              </button>
            </div>
            {saveError && <div className="alert-royal-error w-100 mb-0" role="alert" style={{ fontSize: "0.85rem" }}>{saveError}</div>}
          </div>
        )}

        <div className="acct-grid">
          {/* ─── Main column ─── */}
          <div className="acct-stack">
            {progressStep !== null ? (
              <section className="panel" aria-label="Progress and next step">
                <OrderProgress current={progressStep} />
                <NextStep {...nextStepProps} />
              </section>
            ) : (
              <NextStep {...nextStepProps} standalone />
            )}

            {latexDetails && (
              <LatexDetailsPanel details={latexDetails} editing={editingAll} form={latexForm} setForm={setLatexForm} />
            )}
            {dataAnalysisDetails && (
              <DataAnalysisDetailsPanel details={dataAnalysisDetails} editing={editingAll} form={daForm} setForm={setDaForm} />
            )}

            {/* ─── Files ─── */}
            <section className="panel" aria-labelledby="files-title">
              <div className="panel-head">
                <h2 id="files-title" className="panel-title">
                  <span className="panel-title-icon" aria-hidden="true"><i className="fa-solid fa-paperclip"></i></span>
                  Files
                </h2>
                {files.length > 0 && <span className="tag">{files.length}</span>}
              </div>

              {files.length > 0 ? (
                <ul className="file-list">
                  {files.map((f) => (
                    <li key={f.id}><OrderFileRow file={f} orderId={order.id} /></li>
                  ))}
                </ul>
              ) : (
                <p className="panel-body panel-hint mb-0">
                  No files on this order yet.
                  {order.is_editable_by_client && !editingAll && " Choose Edit order to add some."}
                </p>
              )}

              {editingAll && (
                <form className="upload-zone" onSubmit={submitUploads}>
                  <h3 className="upload-zone-title">Add more files</h3>
                  {uploadError && <div className="alert-royal-error mb-3" role="alert" style={{ fontSize: "0.85rem" }}>{uploadError}</div>}
                  {uploadSuccess && (
                    <div className="alert-royal-success mb-3" role="status" style={{ fontSize: "0.85rem" }}>
                      <i className="fa-solid fa-check me-2" aria-hidden="true"></i>Files uploaded.
                    </div>
                  )}
                  <FileUploadList uploads={uploads} fileTypes={FILE_TYPES} idPrefix="order-upload" />
                  <button type="submit" className="btn-gold btn-compact mt-2" disabled={uploads.isUploading}>
                    {uploads.isUploading
                      ? <><Spinner size="sm" />Uploading…</>
                      : <><i className="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i>Upload files</>}
                  </button>
                </form>
              )}
            </section>

            {/* ─── Status history ─── */}
            <section className="panel" aria-labelledby="history-title">
              <div className="panel-head">
                <h2 id="history-title" className="panel-title">
                  <span className="panel-title-icon" aria-hidden="true"><i className="fa-solid fa-clock-rotate-left"></i></span>
                  Activity
                </h2>
              </div>
              <div className="panel-body">
                {history && history.length > 0 ? (
                  <ol className="history">
                    {/* Backend returns entries newest first (ordering = -changed_at). */}
                    {history.map((item, idx) => (
                      <li key={item.id ?? idx} className={`history-item${idx === 0 ? " is-latest" : ""}`}>
                        <span className="history-dot" aria-hidden="true"></span>
                        <div className="history-title">{getStatusMeta(item.new_status).label}</div>
                        {item.changed_at && (
                          <time className="history-time" dateTime={item.changed_at}>{formatDateTime(item.changed_at)}</time>
                        )}
                        {item.note && <p className="history-note">{item.note}</p>}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="panel-hint mb-0">No activity yet.</p>
                )}
              </div>
            </section>
          </div>

          {/* ─── Sidebar ─── */}
          <aside className="acct-stack" aria-label="Order summary">
            <PaymentSummary
              order={order}
              coupons={coupons}
              onApplyCoupon={handleApplyCoupon}
              onRemoveCoupon={handleRemoveCoupon}
              applyingCode={applyingCode}
              isRemovingCoupon={isRemovingCoupon}
              couponError={couponError}
              couponSuccess={couponSuccess}
            />

            <section className="panel" aria-labelledby="order-info-title">
              <div className="panel-head">
                <h2 id="order-info-title" className="panel-title">
                  <span className="panel-title-icon" aria-hidden="true"><i className="fa-solid fa-circle-info"></i></span>
                  Order info
                </h2>
              </div>
              <div className="panel-body">
                {editingAll && (
                  <div className="mb-3">
                    <label className="form-label-royal" htmlFor="order-priority">Priority</label>
                    <select
                      id="order-priority"
                      className="form-select form-select-royal"
                      value={orderForm.priority}
                      onChange={(e) => setOrderForm((f) => ({ ...f, priority: e.target.value }))}
                    >
                      {PRIORITY_OPTIONS.map((p) => (
                        <option key={p.value} value={p.value}>{p.label}</option>
                      ))}
                    </select>
                  </div>
                )}
                <dl className="kv">
                  <div className="kv-row"><dt>Order ID</dt><dd>#{order.id}</dd></div>
                  <div className="kv-row"><dt>Service</dt><dd>{getServiceLabel(order.service_category)}</dd></div>
                  {!editingAll && <div className="kv-row"><dt>Priority</dt><dd>{getPriorityLabel(order.priority)}</dd></div>}
                  {order.assigned_to && <div className="kv-row"><dt>Assigned expert</dt><dd>#{order.assigned_to}</dd></div>}
                  <div className="kv-row"><dt>Placed</dt><dd>{formatDateTime(order.created_at)}</dd></div>
                  <div className="kv-row"><dt>Last updated</dt><dd>{formatDateTime(order.updated_at)}</dd></div>
                </dl>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
