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
  { value: "client_main_file", label: "Main Document" },
  { value: "client_supporting_file", label: "Supporting File" },
  { value: "client_figure", label: "Figure" },
  { value: "client_template", label: "Template" },
];

export default function CreateLatexOrder() {
  const navigate = useNavigate();
  const { orderId: urlOrderId } = useParams();
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");

  const [priority, setPriority] = useState(DEFAULT_PRIORITY);
  const [details, setDetails] = useState({
    conversion_type: "",
    estimated_pages: "",
    journal_template: "",
    bibliography_style: "apa",
    figures_tables_count: "",
    special_instructions: "",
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
    if (!details.conversion_type) { setError("Conversion type is required."); return; }
    try {
      const result = await createOrderWithDetails({
        service_category: "latex",
        priority,
        conversion_type: details.conversion_type,
        estimated_pages: Number(details.estimated_pages) || 1,
        journal_template: details.journal_template,
        bibliography_style: details.bibliography_style,
        figures_tables_count: Number(details.figures_tables_count) || 0,
        special_instructions: details.special_instructions,
      }).unwrap();
      const newId = result.order_id ?? result.id;
      if (newId == null) throw new Error("Order created but no id was returned.");
      setOrderId(newId);
      navigate(`/orders/create-latex/${newId}`, { replace: true });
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
          <i className="fa-solid fa-file-pen me-2" aria-hidden="true"></i>Place LaTeX Order
        </h1>

        <div className="card-royal p-4">
          <StepIndicator steps={STEPS} current={step} />
          {error && <div className="alert-royal-error mb-3" role="alert">{error}</div>}

          {/* ── STEP 1: Order Details ── */}
          {step === 1 && (
            <form onSubmit={handleNextStep1}>
              <PriorityPicker value={priority} onChange={setPriority} />

              <hr style={{ borderColor: "var(--color-border)", margin: "1.25rem 0" }} />

              {/* LaTeX details */}
              <div className="mb-3">
                <label className="form-label-royal" htmlFor="latex-conversion">Conversion Type</label>
                <select id="latex-conversion" className={selectClass} value={details.conversion_type}
                  onChange={(e) => setDetails((s) => ({ ...s, conversion_type: e.target.value }))}>
                  <option value="">Select type</option>
                  <option value="word_to_latex">Word → LaTeX</option>
                  <option value="pdf_to_latex">PDF → LaTeX</option>
                  <option value="editable_pdf_to_latex">Editable PDF → LaTeX</option>
                  <option value="latex_editing">LaTeX Editing</option>
                </select>
              </div>
              <div className="row g-3 mb-3">
                <div className="col-sm-6">
                  <label className="form-label-royal" htmlFor="latex-pages">Estimated Pages</label>
                  <input id="latex-pages" type="number" min="1" className={inputClass} placeholder="e.g. 15"
                    value={details.estimated_pages}
                    onChange={(e) => setDetails((s) => ({ ...s, estimated_pages: e.target.value }))} />
                </div>
                <div className="col-sm-6">
                  <label className="form-label-royal" htmlFor="latex-figures">Figures / Tables</label>
                  <input id="latex-figures" type="number" min="0" className={inputClass} placeholder="e.g. 5"
                    value={details.figures_tables_count}
                    onChange={(e) => setDetails((s) => ({ ...s, figures_tables_count: e.target.value }))} />
                </div>
              </div>
              <div className="row g-3 mb-3">
                <div className="col-sm-6">
                  <label className="form-label-royal" htmlFor="latex-template">Journal Template</label>
                  <input id="latex-template" type="text" className={inputClass} placeholder="e.g. IEEE, Springer"
                    value={details.journal_template}
                    onChange={(e) => setDetails((s) => ({ ...s, journal_template: e.target.value }))} />
                </div>
                <div className="col-sm-6">
                  <label className="form-label-royal" htmlFor="latex-bib">Bibliography Style</label>
                  <select id="latex-bib" className={selectClass} value={details.bibliography_style}
                    onChange={(e) => setDetails((s) => ({ ...s, bibliography_style: e.target.value }))}>
                    <option value="apa">APA</option>
                    <option value="ieee">IEEE</option>
                    <option value="harvard">Harvard</option>
                    <option value="chicago">Chicago</option>
                    <option value="bibtex">BibTeX</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="mb-4">
                <label className="form-label-royal" htmlFor="latex-instructions">Special Instructions</label>
                <textarea id="latex-instructions" className={inputClass} rows={2} placeholder="Double-column, 10pt font, etc."
                  value={details.special_instructions}
                  onChange={(e) => setDetails((s) => ({ ...s, special_instructions: e.target.value }))}></textarea>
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
                Attach your source documents. You can upload multiple files or skip this step.
              </p>

              <FileUploadList
                uploads={uploads}
                fileTypes={FILE_TYPES}
                accept=".pdf,.doc,.docx,.tex,.zip"
                acceptHint="PDF, DOC, DOCX, TEX, ZIP"
                idPrefix="latex"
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
