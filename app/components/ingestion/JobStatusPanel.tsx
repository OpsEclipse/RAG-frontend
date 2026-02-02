import type { JobSummary, StatusBadge } from "./types";

type JobStatusPanelProps = {
  jobs: JobSummary[];
  receivedCount: number;
  polling: boolean;
  getStatusBadge: (status: string) => StatusBadge;
};

export default function JobStatusPanel({
  jobs,
  receivedCount,
  polling,
  getStatusBadge,
}: JobStatusPanelProps) {
  return (
    <div className="rounded-3xl border border-black/10 bg-white/80 p-6">
      <h3 className="text-lg font-semibold">Latest job status</h3>
      <p className="mt-1 text-sm text-(--ink-muted)">
        Track the most recent submission or paste a job ID below.
      </p>
      <div className="mt-4 grid gap-3 rounded-2xl border border-black/10 bg-(--card) p-4 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-(--ink-muted)">received</span>
          <span className="text-xs font-semibold">{receivedCount}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-(--ink-muted)">polling</span>
          <span className="text-xs font-semibold">
            {polling ? "active" : "idle"}
          </span>
        </div>
        <div className="mt-2 grid gap-2">
          {jobs.length === 0 ? (
            <span className="text-xs text-(--ink-muted)">
              No jobs yet.
            </span>
          ) : (
            jobs.map((job) => {
              const badge = getStatusBadge(job.status);
              return (
                <div
                  key={job.job_id}
                  className="rounded-xl border border-black/10 bg-white/80 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium">
                      {job.filename}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-(--ink-muted)">
                    <span>job_id</span>
                    <span className="font-mono">{job.job_id}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
