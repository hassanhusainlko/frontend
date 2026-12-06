import ServicePage from "../services/ServicePage";
import { COMMON_FAQ, COMMON_HIGHLIGHTS } from "../services/serviceContent";

const BARS = [42, 68, 55, 88, 74, 96];

/** Decorative hero visual: an illustrative analysis summary (labelled as a sample). */
function AnalysisPreview() {
  return (
    <div className="svc-doc">
      <div className="svc-doc-bar">
        <i className="fa-solid fa-circle"></i><i className="fa-solid fa-circle"></i><i className="fa-solid fa-circle"></i>
        <span>analysis-report.pdf</span>
      </div>
      <span className="svc-doc-tag">Sample</span>
      <div className="svc-chart">
        {BARS.map((h, i) => <span key={i} style={{ height: `${h}%` }} />)}
      </div>
      <ul className="svc-stats">
        <li>Independent t-test <b>p = 0.012</b></li>
        <li>Cronbach&apos;s alpha <b>α = 0.87</b></li>
        <li>Hazard ratio (95% CI) <b>0.71 (0.58–0.86)</b></li>
      </ul>
    </div>
  );
}

const CONFIG = {
  hero: {
    eyebrow: "Medical research statistics",
    eyebrowIcon: "fa-heart-pulse",
    title: "Medical Data Analysis Services",
    intro:
      "Specialised statistical analysis for medical research articles, PG dissertations and PhD theses, using established biostatistical methods.",
    cta: { to: "/orders/create-data-analysis", label: "Start an analysis order" },
    visual: <AnalysisPreview />,
  },
  highlights: COMMON_HIGHLIGHTS,
  services: {
    title: "What we do",
    intro: "End-to-end support for medical research, from raw clinical data to results you can publish.",
    items: [
      { icon: "fa-chart-line", title: "Statistical analysis", desc: "Regression, ANOVA, t-tests, chi-square, correlation and advanced biostatistics." },
      { icon: "fa-database", title: "Data cleaning & preparation", desc: "Clinical datasets organised, with missing values and outliers handled properly." },
      { icon: "fa-chart-pie", title: "Data visualisation", desc: "Publication-ready charts, survival curves and forest plots." },
      { icon: "fa-file-lines", title: "Thesis & report writing", desc: "Full reports with introduction, review of literature, methodology, results and references." },
      { icon: "fa-heart-pulse", title: "Clinical study analysis", desc: "Clinical trials, cohort, case-control and longitudinal studies." },
      { icon: "fa-clipboard-list", title: "Survey analysis", desc: "Questionnaire validation, factor analysis and reliability testing (Cronbach's alpha)." },
    ],
  },
  tools: {
    title: "Tools we use",
    intro: "Industry-standard statistical software, matched to your data and your department's expectations.",
    items: [
      { name: "SPSS", icon: "fa-solid fa-cube" },
      { name: "Stata", icon: "fa-solid fa-database" },
      { name: "R", icon: "fa-brands fa-r-project" },
      { name: "Python", icon: "fa-brands fa-python" },
      { name: "Excel", icon: "fa-regular fa-file-excel" },
      { name: "JASP", icon: "fa-solid fa-flask" },
    ],
  },
  steps: {
    intro: "From your dataset to a clear, submission-ready report.",
    items: [
      { title: "Share your data", desc: "Tell us your research objective and upload your dataset (Excel, CSV, SPSS, Stata or SQL)." },
      { title: "Get your quote", desc: "We review the scope and confirm the price. Pay 30% to start." },
      { title: "Review your report", desc: "Check the methods, results, charts and interpretation, and request changes if needed." },
      { title: "Download final files", desc: "Approve, pay the balance, and download your report as PDF, Word or LaTeX." },
    ],
  },
  faq: [
    {
      q: "Which data formats do you accept?",
      a: "Excel, CSV, SQL, SPSS and Stata files. If your data is in another format, choose “Other” when you place the order and tell us about it.",
    },
    {
      q: "What will I receive?",
      a: "A report in PDF, Word or LaTeX with the analysis, results and interpretation, plus charts if you ask for them. You can also add Introduction, Review of Literature and reference-management chapters.",
    },
    ...COMMON_FAQ,
  ],
  cta: {
    title: "Need help with your analysis?",
    text: "Share your data and objective, and our statisticians will take it from there.",
  },
};

export default function DataAnalysis() {
  return <ServicePage config={CONFIG} />;
}
