// Mirrors Order.SERVICE_CHOICES / PRIORITY_CHOICES in the Django backend.
export const SERVICE_LABELS = {
  latex: "LaTeX Writing",
  data_analysis: "Data Analysis",
};

export const PRIORITY_OPTIONS = [
  { value: "standard", label: "Standard" },
  { value: "urgent", label: "Urgent" },
];

export const DEFAULT_PRIORITY = "standard";

export const getPriorityLabel = (value) =>
  PRIORITY_OPTIONS.find((p) => p.value === value)?.label || "Standard";

// Mirrors OrderFile.FILE_TYPE_CHOICES. preview/revision/final are uploaded by the team.
export const FILE_TYPE_LABELS = {
  client_main_file: "Main File",
  client_supporting_file: "Supporting File",
  client_figure: "Figure / Image",
  client_template: "Journal Template",
  preview: "Preview",
  revision: "Revision",
  final: "Final Deliverable",
};

export const getFileTypeLabel = (value) =>
  FILE_TYPE_LABELS[value] || (value ? value.replace(/_/g, " ") : "File");
