type JobLookupPanelProps = {
  lookupJobId: string;
  onLookup: () => void;
  onLookupJobIdChange: (value: string) => void;
};

export default function JobLookupPanel({
  lookupJobId,
  onLookup,
  onLookupJobIdChange,
}: JobLookupPanelProps) {
  return (
    <div className="rounded-3xl border border-black/10 bg-[var(--card)] p-6">
      <h3 className="text-lg font-semibold">Check a job ID</h3>
      <p className="mt-1 text-sm text-[var(--ink-muted)]">
        GET /v1/ingest/&#123;job_id&#125;
      </p>
      <div className="mt-4 grid gap-3">
        <input
          type="text"
          placeholder="9d6f7f8b-6a3d-4b3a-9d0c-1e2a4c8d9f01"
          className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm font-mono"
          value={lookupJobId}
          onChange={(event) => onLookupJobIdChange(event.target.value)}
        />
        <button
          type="button"
          className="h-11 rounded-full border border-black/20 bg-white text-sm font-semibold transition hover:bg-black hover:text-white"
          onClick={onLookup}
        >
          Check Status
        </button>
      </div>
    </div>
  );
}
