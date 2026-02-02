# RAG Frontend: Project Overview

## Purpose
Build a Next.js front-end for the RAG ingestion pipeline that lets users upload documents, configure headers/metadata, and track ingestion jobs.

## Scope
- Front-end UI for ingestion workflow.
- Integrate with the FastAPI RAG Ingestion API.
- Support drag-and-drop uploads with optional metadata and routing hints.
- Provide job status lookup.

## Users
- Internal or admin users uploading documents for ingestion.

## Functional Requirements
- Drag-and-drop file upload (PDF, CSV, JSON, DOCX, TXT).
- Standard file picker as fallback.
- Select Pinecone namespace (personal_life, professional_life, about_rag) or routing mode.
- Select Pinecone index.
- Provide optional metadata as JSON string.
- Submit multipart/form-data to `POST /v1/ingest`.
- Display returned jobs + received_count.
- Poll `GET /v1/ingest/{job_id}` per file for job status.
- Show job states returned by the API.
- Allow entering a job_id to check status later.

## Non-Functional Requirements
- Responsive layout for desktop and mobile.
- Clear error handling and validation messages.
- Accessible drag/drop and form controls.
- Keep API host configurable via environment variable.

## UI Overview
- Ingestion form:
  - Drag-and-drop zone + file picker.
  - Namespace dropdown.
  - Index dropdown or text input (config-driven).
  - Metadata JSON textarea (optional).
  - Submit button + loading state.
- Status panel:
  - Show per-file job status list.
  - Manual job_id lookup.

## API Integration
### POST /v1/ingest
- Content-Type: multipart/form-data
- Fields:
  - file (binary, repeated per file)
  - namespace (string, required when routing_mode=manual)
  - index (string, required)
  - metadata_json (string, optional)
  - routing_mode (string, optional)
- Routing mode values: auto, manual, per_chunk. Manual uses namespace for routing.
- Success: 202 Accepted

### GET /v1/ingest/{job_id}
- Response: IngestJobRecord
- Status values: can be any string returned by the API.

## Data Model (Client)
- `IngestRequest`:
  - file: File[]
  - namespace?: string
  - index: string
  - metadata_json?: string
  - routing_mode?: string
- `IngestAccepted`:
  - jobs: { job_id: string; filename: string; status: string }[]
  - received_count: number
- `IngestJobRecord`:
  - job_id: string
  - filename: string
  - content_type?: string | null
  - status: string
  - metadata?: Record<string, unknown>

## Configuration
- `NEXT_PUBLIC_RAG_API_BASE_URL` (e.g., https://api.example.com)
- Namespace list can be static or fetched from config.
- Index list can be static or fetched from config.

## Milestones
1. Create ingestion form UI and validation.
2. Wire POST /v1/ingest and show success/error states.
3. Add status polling and manual job lookup.
4. Final UX polish and accessibility pass.

## Open Questions
- Should index/namespace lists be hard-coded or fetched from backend?
- Maximum file size and upload limits?
- Authentication requirements?
