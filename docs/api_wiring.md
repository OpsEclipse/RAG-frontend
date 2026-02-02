# API Wiring Notes

## Goal
Wire the MVP UI to the RAG Ingestion API for file upload, response display, and job status polling.

## Endpoints
- `POST /v1/ingest` (multipart/form-data)
- `GET /v1/ingest/{job_id}`

## Environment Configuration
- `NEXT_PUBLIC_RAG_API_BASE_URL` (example: `https://api.example.com`)

## Client Data Types
```ts
type IngestRequest = {
  file: File;
  namespace: string;
  index: string;
  metadata_json?: string;
  routing_mode?: string;
};

// routing_mode values: auto, manual, per_chunk. Manual uses namespace for routing.

type JobSummary = {
  job_id: string;
  filename: string;
  status: string;
};

type IngestAccepted = {
  jobs: JobSummary[];
  received_count: number;
};

type IngestJobRecord = {
  job_id: string;
  filename: string;
  content_type?: string | null;
  status: string;
  metadata?: Record<string, unknown>;
};
```

## Multipart Form Submission
```ts
const formData = new FormData();
files.forEach((file) => formData.append("file", file));
if (routing_mode === "manual") formData.append("namespace", namespace);
formData.append("index", index);
if (metadata_json) formData.append("metadata_json", metadata_json);
if (routing_mode) formData.append("routing_mode", routing_mode);
```

## Fetch: POST /v1/ingest
```ts
const res = await fetch(`${baseUrl}/v1/ingest`, {
  method: "POST",
  body: formData,
});

if (!res.ok) {
  const errorPayload = await res.json().catch(() => null);
  throw new Error(errorPayload?.message ?? "Ingest request failed");
}

const data: IngestAccepted = await res.json();
```

## Fetch: GET /v1/ingest/{job_id}
```ts
const res = await fetch(`${baseUrl}/v1/ingest/${jobId}`, {
  method: "GET",
});

if (!res.ok) {
  const errorPayload = await res.json().catch(() => null);
  throw new Error(errorPayload?.message ?? "Job lookup failed");
}

const job: IngestJobRecord = await res.json();
```

## Polling Strategy
- After a successful POST, poll each job by job_id every 3-5 seconds.
- Stop polling a job when status is `completed` or `failed`.
- Allow manual job ID lookup to re-trigger polling.

## UI State
- `isSubmitting` (boolean)
- `jobs?: JobSummary[]`
- `receivedCount?: number`
- `errorMessage?: string`
- `polling` (boolean)

## Suggested Component Split
- `IngestForm`
- `JobStatusCard`
- `JobLookup`

## Edge Cases
- Missing file or namespace/index before submit.
- Invalid JSON in metadata textarea.
- Large file upload (surface API error).
- Job not found (404 on GET).
