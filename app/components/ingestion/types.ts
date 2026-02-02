export type JobSummary = {
  job_id: string;
  filename: string;
  status: string;
};

export type SelectedFile = {
  id: string;
  file: File;
  status: "ready" | "queued" | "processed" | "failed" | "error";
  jobId?: string;
};

export type StatusBadge = {
  label: string;
  className: string;
};
