import { humanize } from "../../utils/format";

const CHAPTERS = [
  { key: "introduction", label: "Introduction" },
  { key: "review_of_literature", label: "Review of Literature" },
  { key: "managing_references", label: "Managing References" },
];

function Panel({ icon, title, children }) {
  return (
    <section className="panel" aria-label={title}>
      <div className="panel-head">
        <h2 className="panel-title">
          <span className="panel-title-icon" aria-hidden="true"><i className={`fa-solid ${icon}`}></i></span>
          {title}
        </h2>
      </div>
      <div className="panel-body">{children}</div>
    </section>
  );
}

function Facts({ items }) {
  return (
    <dl className="facts">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

function TextBlock({ label, value }) {
  if (!value) return null;
  return (
    <div className="fact-block">
      <h3>{label}</h3>
      <p>{value}</p>
    </div>
  );
}

export function LatexDetailsPanel({ details, editing, form, setForm }) {
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  return (
    <Panel icon="fa-file-code" title="LaTeX details">
      {editing ? (
        <div className="row g-3">
          <div className="col-sm-6">
            <label className="form-label-royal" htmlFor="order-conversion-type">Conversion type</label>
            <select id="order-conversion-type" className="form-select form-select-royal" value={form.conversion_type} onChange={set("conversion_type")}>
              <option value="word_to_latex">Word → LaTeX</option>
              <option value="pdf_to_latex">PDF → LaTeX</option>
              <option value="editable_pdf_to_latex">Editable PDF → LaTeX</option>
              <option value="latex_editing">LaTeX Editing</option>
            </select>
          </div>
          <div className="col-sm-6">
            <label className="form-label-royal" htmlFor="order-bibliography-style">Bibliography style</label>
            <select id="order-bibliography-style" className="form-select form-select-royal" value={form.bibliography_style} onChange={set("bibliography_style")}>
              <option value="apa">APA</option>
              <option value="ieee">IEEE</option>
              <option value="harvard">Harvard</option>
              <option value="chicago">Chicago</option>
              <option value="bibtex">BibTeX</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="col-sm-6">
            <label className="form-label-royal" htmlFor="order-estimated-pages">Estimated pages</label>
            <input id="order-estimated-pages" type="number" min="1" className="form-control form-control-royal" value={form.estimated_pages} onChange={set("estimated_pages")} />
          </div>
          <div className="col-sm-6">
            <label className="form-label-royal" htmlFor="order-figures-tables">Figures / tables</label>
            <input id="order-figures-tables" type="number" min="0" className="form-control form-control-royal" value={form.figures_tables_count} onChange={set("figures_tables_count")} />
          </div>
          <div className="col-12">
            <label className="form-label-royal" htmlFor="order-journal-template">Journal template</label>
            <input id="order-journal-template" type="text" className="form-control form-control-royal" placeholder="e.g. IEEE, Springer" value={form.journal_template} onChange={set("journal_template")} />
          </div>
          <div className="col-12">
            <label className="form-label-royal" htmlFor="order-special-instructions">Special instructions</label>
            <textarea id="order-special-instructions" className="form-control form-control-royal" rows={3} value={form.special_instructions} onChange={set("special_instructions")} />
          </div>
        </div>
      ) : (
        <>
          <Facts
            items={[
              ["Conversion type", humanize(details.conversion_type)],
              ["Estimated pages", details.estimated_pages],
              ["Journal template", details.journal_template],
              ["Bibliography style", details.bibliography_style],
              ["Figures / tables", details.figures_tables_count ?? "—"],
            ]}
          />
          <TextBlock label="Special instructions" value={details.special_instructions} />
        </>
      )}
    </Panel>
  );
}

export function DataAnalysisDetailsPanel({ details, editing, form, setForm }) {
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const chapters = CHAPTERS.filter((c) => details[c.key]);
  return (
    <Panel icon="fa-chart-column" title="Data analysis details">
      {editing ? (
        <div className="row g-3">
          <div className="col-sm-6">
            <label className="form-label-royal" htmlFor="order-analysis-for">Analysis for</label>
            <select id="order-analysis-for" className="form-select form-select-royal" value={form.analysis_for} onChange={set("analysis_for")}>
              <option value="">Select purpose</option>
              <option value="research_article">Research Article</option>
              <option value="pg_dissertation">PG Dissertation</option>
              <option value="phd_thesis">PhD Thesis</option>
            </select>
          </div>
          <div className="col-sm-6">
            <label className="form-label-royal" htmlFor="order-data-type">Data type</label>
            <select id="order-data-type" className="form-select form-select-royal" value={form.data_type} onChange={set("data_type")}>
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
            <input id="order-title" type="text" className="form-control form-control-royal" value={form.title} onChange={set("title")} />
          </div>
          <div className="col-sm-6">
            <label className="form-label-royal" htmlFor="order-charts-required">Charts required?</label>
            <select id="order-charts-required" className="form-select form-select-royal" value={form.charts_required} onChange={set("charts_required")}>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </div>
          <div className="col-sm-6">
            <label className="form-label-royal" htmlFor="order-report-format">Report format</label>
            <select id="order-report-format" className="form-select form-select-royal" value={form.report_format} onChange={set("report_format")}>
              <option value="pdf">PDF</option>
              <option value="docx">Word (DOCX)</option>
              <option value="latex">LaTeX</option>
              <option value="other">Other</option>
            </select>
          </div>
          <fieldset className="col-12">
            <legend className="form-label-royal d-block mb-2">Chapters required</legend>
            <div className="d-flex flex-column gap-2">
              {CHAPTERS.map(({ key, label }) => (
                <label key={key} className="d-flex align-items-center gap-2" style={{ cursor: "pointer", color: "var(--color-text-primary)", minHeight: 28 }}>
                  <input
                    type="checkbox"
                    checked={form[key]}
                    onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.checked }))}
                    style={{ accentColor: "var(--color-primary)", width: 18, height: 18 }}
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="col-12">
            <label className="form-label-royal" htmlFor="order-analysis-objective">Analysis objective</label>
            <textarea id="order-analysis-objective" className="form-control form-control-royal" rows={3} value={form.analysis_objective} onChange={set("analysis_objective")} />
          </div>
          <div className="col-12">
            <label className="form-label-royal" htmlFor="order-additional-notes">Additional notes</label>
            <textarea id="order-additional-notes" className="form-control form-control-royal" rows={2} value={form.additional_notes} onChange={set("additional_notes")} />
          </div>
        </div>
      ) : (
        <>
          <Facts
            items={[
              ["Analysis for", humanize(details.analysis_for)],
              ["Data type", details.data_type],
              ["Charts required", details.charts_required],
              ["Report format", details.report_format],
            ]}
          />
          <TextBlock label="Title" value={details.title} />
          {chapters.length > 0 && (
            <div className="fact-block">
              <h3>Chapters required</h3>
              <div className="d-flex flex-wrap gap-2">
                {chapters.map((c) => (
                  <span key={c.key} className="tag tag-brand"><i className="fa-solid fa-check" aria-hidden="true"></i>{c.label}</span>
                ))}
              </div>
            </div>
          )}
          <TextBlock label="Analysis objective" value={details.analysis_objective} />
          <TextBlock label="Additional notes" value={details.additional_notes} />
        </>
      )}
    </Panel>
  );
}
