import ServicePage from "../services/ServicePage";
import { COMMON_FAQ, COMMON_HIGHLIGHTS } from "../services/serviceContent";

/** Decorative hero visual: LaTeX source and its typeset result. */
function LatexPreview() {
  return (
    <div className="svc-doc">
      <div className="svc-doc-bar">
        <i className="fa-solid fa-circle"></i><i className="fa-solid fa-circle"></i><i className="fa-solid fa-circle"></i>
        <span>paper.tex</span>
      </div>
      <pre className="svc-code">
        <span className="k">\section</span>{"{Results}\n"}
        {"The model fits well ("}<span className="m">$R^2 = 0.94$</span>{").\n"}
        <span className="k">\begin</span>{"{equation}\n"}
        {"  y = \\beta_0 + \\beta_1 x + \\varepsilon\n"}
        <span className="k">\end</span>{"{equation}"}
      </pre>
      <div className="svc-render">
        <h4>1&ensp;Results</h4>
        <p>The model fits well (<i>R</i><sup>2</sup> = 0.94).</p>
        <div className="eq">
          y = β<sub>0</sub> + β<sub>1</sub>x + ε<span>(1)</span>
        </div>
      </div>
    </div>
  );
}

const CONFIG = {
  hero: {
    eyebrow: "Academic typesetting",
    eyebrowIcon: "fa-file-code",
    title: "Professional LaTeX Writing Services",
    intro:
      "High-quality LaTeX formatting for research papers, dissertations, books and journal submissions — converted from Word or PDF, or built from scratch.",
    cta: { to: "/orders/create-latex", label: "Start a LaTeX order" },
    visual: <LatexPreview />,
  },
  highlights: COMMON_HIGHLIGHTS,
  services: {
    title: "What we do",
    intro: "End-to-end LaTeX support, from conversion to final journal formatting.",
    items: [
      { icon: "fa-arrow-right-arrow-left", title: "Word / PDF to LaTeX", desc: "Word, PDF and editable PDF documents converted into clean, well-structured LaTeX." },
      { icon: "fa-pen-to-square", title: "LaTeX editing & formatting", desc: "Fix and polish existing LaTeX — equations, tables, figures and cross-references." },
      { icon: "fa-book", title: "Journal-ready formatting", desc: "Your manuscript formatted to journal guidelines such as IEEE, Springer and Elsevier." },
      { icon: "fa-rectangle-list", title: "Bibliography management", desc: "References set up in APA, IEEE, Harvard, Chicago, BibTeX or a custom style." },
      { icon: "fa-table", title: "Tables, figures & layout", desc: "Clean table design, figure placement and page layout with proper numbering and captions." },
      { icon: "fa-graduation-cap", title: "Thesis & dissertation", desc: "Complete formatting including front matter, chapters, appendices and indexes." },
    ],
  },
  tools: {
    title: "Journal templates & citation styles",
    intro: "We work with the templates publishers expect, and any major bibliography style.",
    items: [
      { name: "IEEE", icon: "fa-solid fa-microchip" },
      { name: "Springer", icon: "fa-solid fa-book-open" },
      { name: "Elsevier", icon: "fa-solid fa-flask" },
      { name: "APA", icon: "fa-solid fa-quote-right" },
      { name: "Chicago", icon: "fa-solid fa-landmark" },
      { name: "Harvard", icon: "fa-solid fa-building-columns" },
    ],
  },
  steps: {
    intro: "From your source document to a polished, submission-ready LaTeX file.",
    items: [
      { title: "Send your document", desc: "Upload your Word, PDF or LaTeX file and tell us the journal template or citation style." },
      { title: "Get your quote", desc: "We review the page count and requirements, then confirm the price. Pay 30% to start." },
      { title: "Review the preview", desc: "Check the compiled PDF and request any changes to formatting or layout." },
      { title: "Download final files", desc: "Approve, pay the balance, and download your LaTeX source and compiled PDF." },
    ],
  },
  faq: [
    {
      q: "What files can you work from?",
      a: "Word documents, PDFs (including editable PDFs) and existing LaTeX projects. Send your figures and journal template along with the main file if you have them.",
    },
    {
      q: "How long does it take?",
      a: "As a guide, standard orders take about 3–4 working days per 30 pages and urgent orders about 1–2 working days per 30 pages. Your quote confirms the exact timeline.",
    },
    ...COMMON_FAQ,
  ],
  cta: {
    title: "Ready for publication-ready LaTeX?",
    text: "Upload your document and our typesetters will take it from there.",
  },
};

export default function LatexWriting() {
  return <ServicePage config={CONFIG} />;
}
