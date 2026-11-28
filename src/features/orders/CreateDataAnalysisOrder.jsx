import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useCreateOrderWithDetailsMutation } from "./ordersApi";
import StepIndicator from "../../components/ui/StepIndicator";
import PriorityPicker from "../../components/ui/PriorityPicker";
import FileUploadList from "../../components/ui/FileUploadList";
import Spinner from "../../components/ui/Spinner";
import { useFileUploads } from "../../hooks/useFileUploads";
import { DEFAULT_PRIORITY } from "../../constants/orderTypes";

const STEPS = ["Order Details", "Upload Files"];

const FILE_TYPES = [
  { value: "client_main_file", label: "Main Data File" },
  { value: "client_supporting_file", label: "Supporting Document" },
  { value: "client_figure", label: "Figure / Chart" },
];

export default function CreateDataAnalysisOrder() {
  const navigate = useNavigate();
  const { orderId: urlOrderId } = useParams();
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");

  const [priority, setPriority] = useState(DEFAULT_PRIORITY);
  const [details, setDetails] = useState({
    analysis_for: "",
    title: "",
    data_type: "",
    analysis_objective: "",
    charts_required: "yes",
    report_format: "pdf",
    additional_notes: "",
    introduction: false,
    review_of_literature: false,
    managing_references: false,
  });

  const uploads = useFileUploads();

  const [orderId, setOrderId] = useState(null);
  const [createOrderWithDetails, { isLoading: isCreating }] = useCreateOrderWithDetailsMutation();

  useEffect(() => {
    const parsed = Number(urlOrderId);
    if (Number.isInteger(parsed) && parsed > 0) {
      setOrderId(parsed);
      setStep(2);
    }
  }, [urlOrderId]);

  const inputClass = "form-control form-control-royal";
  const selectClass = "form-select form-select-royal";

  const handleNextStep1 = async (e) => {
    e.preventDefault();
    setError("");
    if (!details.analysis_for) { setError("Please select what this analysis is for."); return; }
    if (!details.data_type) { setError("Data type is required."); return; }
    if (!details.analysis_objective.trim()) { setError("Analysis objective is required."); return; }
    try {
      const result = await createOrderWithDetails({
        service_category: "data_analysis",
        priority,
        analysis_for: details.analysis_for,
        title: details.title,
        data_type: details.data_type,
        analysis_objective: details.analysis_objective,
        charts_required: details.charts_required,
        report_format: details.report_format,
        additional_notes: details.additional_notes,
        introduction: details.introduction,
        review_of_literature: details.review_of_literature,
        managing_references: details.managing_references,
      }).unwrap();
      const newId = result.order_id ?? result.id;
      if (newId == null) throw new Error("Order created but no id was returned.");
      setOrderId(newId);
      navigate(`/orders/create-data-analysis/${newId}`, { replace: true });
      setStep(2);
    } catch (err) {
      setError(err?.data?.detail || err?.data?.message || err?.message || "Failed to create order.");
    }
  };

  const submitFinal = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await uploads.uploadAll(orderId);
      navigate(`/dashboard/orders/${orderId}`);
    } catch (err) {
      // Stay on the page so the user can retry or skip; the order already exists.
      setError(`${err.message} Your order was created — you can retry, or skip and upload later from the order page.`);
    }
  };

  const skipUpload = () => {
    navigate(`/dashboard/orders/${orderId}`);
  };

  const isSubmitting = isCreating || uploads.isUploading;

  return (
    <div className="page-shell">
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        <h1 className="page-title text-center mb-4">
          <i className="fa-solid fa-chart-line me-2" aria-hidden="true"></i>Place Data Analysis Order
        </h1>

        <div className="card-royal p-4">
          <StepIndicator steps={STEPS} current={step} />
          {error && <div className="alert-royal-error mb-3" role="alert">{error}</div>}

          {/* ── STEP 1: Order Details ── */}
          {step === 1 && (
            <form onSubmit={handleNextStep1}>
              <PriorityPicker value={priority} onChange={setPriority} />

              <hr style={{ borderColor: "var(--color-border)", margin: "1.25rem 0" }} />

              {/* Analysis details */}
              <div className="mb-3">
                <label className="form-label-royal" htmlFor="da-for">Analysis For</label>
                <select id="da-for" className={selectClass} value={details.analysis_for}
                  onChange={(e) => setDetails((s) => ({ ...s, analysis_for: e.target.value }))}>
                  <option value="">Select purpose</option>
                  <option value="research_article">Research Article</option>
                  <option value="pg_dissertation">PG Dissertation</option>
                  <option value="phd_thesis">PhD Thesis</option>
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label-royal" htmlFor="da-title">
                  Title <span className="text-royal-muted">(optional)</span>
                </label>
                <input id="da-title" type="text" className={inputClass}
                  placeholder="e.g. Prevalence of anaemia among pregnant women in a rural district"
                  value={details.title}
                  onChange={(e) => setDetails((s) => ({ ...s, title: e.target.value }))} />
              </div>
              <div className="mb-3">
                <label className="form-label-royal" htmlFor="da-type">Data Type</label>
                <select id="da-type" className={selectClass} value={details.data_type}
                  onChange={(e) => setDetails((s) => ({ ...s, data_type: e.target.value }))}>
                  <option value="">Select data type</option>
                  <option value="excel">Excel</option>
                  <option value="csv">CSV</option>
                  <option value="sql">SQL</option>
                  <option value="spss">SPSS</option>
                  <option value="stata">Stata</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label-royal" htmlFor="da-objective">Analysis Objective</label>
                <textarea id="da-objective" className={inputClass} rows={3}
                  placeholder="e.g. Compare outcomes between groups and identify associated risk factors"
                  value={details.analysis_objective}
                  onChange={(e) => setDetails((s) => ({ ...s, analysis_objective: e.target.value }))}></textarea>
              </div>
              <div className="row g-3 mb-3">
                <div className="col-sm-6">
                  <label className="form-label-royal" htmlFor="da-charts">Charts Required?</label>
                  <select id="da-charts" className={selectClass} value={details.charts_required}
                    onChange={(e) => setDetails((s) => ({ ...s, charts_required: e.target.value }))}>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
                <div className="col-sm-6">
                  <label className="form-label-royal" htmlFor="da-format">Report Format</label>
                  <select id="da-format" className={selectClass} value={details.report_format}
                    onChange={(e) => setDetails((s) => ({ ...s, report_format: e.target.value }))}>
                    <option value="pdf">PDF</option>
                    <option value="docx">Word (DOCX)</option>
                    <option value="latex">LaTeX</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <fieldset className="mb-3">
                <legend className="form-label-royal d-block mb-2">Chapters Required</legend>
                <div className="d-flex flex-column gap-2">
                  {[
                    { key: "introduction", label: "Introduction" },
                    { key: "review_of_literature", label: "Review of Literature" },
                    { key: "managing_references", label: "Managing References" },
                  ].map(({ key, label }) => (
                    <label key={key} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: "0.9rem", color: "var(--color-text-primary)" }}>
                      <input type="checkbox" checked={details[key]}
                        onChange={(e) => setDetails((s) => ({ ...s, [key]: e.target.checked }))}
                        style={{ accentColor: "var(--color-crimson)", width: 16, height: 16 }} />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="mb-4">
                <label className="form-label-royal" htmlFor="da-notes">Additional Notes</label>
                <textarea id="da-notes" className={inputClass} rows={2}
                  placeholder="e.g. Include chi-square tests and logistic regression"
                  value={details.additional_notes}
                  onChange={(e) => setDetails((s) => ({ ...s, additional_notes: e.target.value }))}></textarea>
              </div>

              <button type="submit" className="btn-gold" disabled={isCreating}>
                {isCreating
                  ? <><Spinner size="sm" className="me-2" />Creating…</>
                  : <><i className="fa-solid fa-arrow-right me-2"></i>Next</>}
              </button>
            </form>
          )}

          {/* ── STEP 2: Upload Files ── */}
          {step === 2 && (
            <form onSubmit={submitFinal}>
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.88rem", marginBottom: "1.25rem" }}>
                Attach your data files. You can upload multiple files or skip this step.
              </p>

              <FileUploadList
                uploads={uploads}
                fileTypes={FILE_TYPES}
                accept=".xlsx,.xls,.csv,.sav,.dta,.pdf,.docx"
                acceptHint="XLSX, CSV, SAV (SPSS), DTA (Stata), PDF, DOCX"
                idPrefix="da"
              />

              <div className="d-flex gap-2 flex-wrap">
                <button type="button" className="btn-outline-gold"
                  onClick={() => { setError(""); setStep(1); }} disabled={isSubmitting}>
                  <i className="fa-solid fa-arrow-left me-2"></i>Back
                </button>
                <button type="submit" className="btn-gold" disabled={isSubmitting}>
                  {isSubmitting
                    ? <><Spinner size="sm" className="me-2" />Uploading…</>
                    : <><i className="fa-solid fa-paper-plane me-2"></i>Submit Order</>}
                </button>
                <button type="button" className="btn-outline-gold"
                  onClick={skipUpload} disabled={isSubmitting}>
                  Skip Upload
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
