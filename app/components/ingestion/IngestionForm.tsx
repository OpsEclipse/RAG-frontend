import type React from "react";

import { formatBytes } from "./utils";
import type { SelectedFile } from "./types";

type IngestionFormProps = {
  activeFiles: SelectedFile[];
  completedFiles: SelectedFile[];
  namespace: string;
  namespaces: string[];
  indexName: string;
  metadataJson: string;
  metadataJsonError: string | null;
  isSubmitting: boolean;
  isSubmitDisabled: boolean;
  isBaseUrlMissing: boolean;
  apiBaseUrl: string;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onNamespaceChange: (value: string) => void;
  onIndexNameChange: (value: string) => void;
  onMetadataJsonChange: (value: string) => void;
  onRemoveFile: (id: string) => void;
};

export default function IngestionForm({
  activeFiles,
  completedFiles,
  namespace,
  namespaces,
  indexName,
  metadataJson,
  metadataJsonError,
  isSubmitting,
  isSubmitDisabled,
  isBaseUrlMissing,
  apiBaseUrl,
  onSubmit,
  onFileChange,
  onNamespaceChange,
  onIndexNameChange,
  onMetadataJsonChange,
  onRemoveFile,
}: IngestionFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="fade-up rounded-3xl border border-black/10 bg-(--card) p-6 shadow-[0_30px_80px_rgba(12,16,20,0.08)] sm:p-8"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Ingestion Upload</h2>
          <p className="text-sm text-(--ink-muted)">
            Submit files  to the RAG ingestion API.
          </p>
        </div>
        <div className="rounded-full border border-black/10 bg-white px-3 py-1 text-xs text-(--ink-muted)">
          POST /v1/ingest
        </div>
      </div>

      <div className="mt-6 grid gap-5">
        <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-black/20 bg-white/70 px-6 py-8 text-center transition hover:border-black/40">
          <span className="text-sm font-medium">
            {activeFiles.length === 0
              ? "Drop files here or click to browse"
              : activeFiles.length === 1
                ? activeFiles[0]?.file.name
                : `${activeFiles.length} files selected`}
          </span>
          <span className="text-xs text-(--ink-muted)">
            PDF, CSV, JSON, DOCX, TXT, or MD
          </span>
          <input
            type="file"
            className="sr-only"
            accept=".pdf,.csv,.json,.docx,.txt,.md"
            multiple
            onChange={onFileChange}
          />
        </label>
        {activeFiles.length > 0 ? (
          <div className="grid gap-3 rounded-2xl border border-black/10 bg-white/80 p-4 text-sm">
            <div className="flex items-center justify-between text-xs text-(--ink-muted)">
              <span>{activeFiles.length} selected</span>
              <span>
                {formatBytes(
                  activeFiles.reduce(
                    (total, item) => total + item.file.size,
                    0
                  )
                )}{" "}
                total
              </span>
            </div>
            <div className="grid gap-2">
              {activeFiles.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-black/10 bg-white/90 p-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">
                        {item.file.name}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-3 text-xs text-(--ink-muted)">
                        <span>{formatBytes(item.file.size)}</span>
                        <span>{item.file.type || "unknown type"}</span>
                        <span>
                          {new Date(
                            item.file.lastModified
                          ).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-(--accent-soft) px-2 py-1 text-[11px] font-medium text-[#7c2d12]">
                        {item.status === "queued"
                          ? "Queued"
                          : item.status === "error"
                            ? "Error"
                            : "Ready"}
                      </span>
                      <button
                        type="button"
                        className="rounded-full border border-black/10 px-3 py-1 text-xs text-(--ink-muted) transition hover:border-black/30 hover:text-foreground"
                        onClick={() => onRemoveFile(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
        {completedFiles.length > 0 ? (
          <div className="grid gap-3 rounded-2xl border border-black/10 bg-white/70 p-4 text-sm">
            <div className="text-xs font-semibold text-(--ink-muted)">
              Completed this session
            </div>
            <div className="grid gap-2">
              {completedFiles.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-black/10 bg-white/90 p-3 opacity-70 grayscale"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">
                        {item.file.name}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-3 text-xs text-(--ink-muted)">
                        <span>{formatBytes(item.file.size)}</span>
                        <span>{item.file.type || "unknown type"}</span>
                        <span>
                          {new Date(
                            item.file.lastModified
                          ).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-1 text-[11px] font-medium ${
                          item.status === "failed"
                            ? "bg-[#fee2e2] text-[#991b1b]"
                            : "bg-[#dbeafe] text-[#1d4ed8]"
                        }`}
                      >
                        {item.status === "failed" ? "Failed" : "Processed"}
                      </span>
                      <button
                        type="button"
                        className="rounded-full border border-black/10 px-3 py-1 text-xs text-(--ink-muted) transition hover:border-black/30 hover:text-foreground"
                        onClick={() => onRemoveFile(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm">
            Namespace
            <select
              className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm"
              value={namespace}
              onChange={(event) => onNamespaceChange(event.target.value)}
            >
              {namespaces.map((item) => (
                <option key={item} value={item}>
                  {item === "auto"
                    ? "auto"
                    : item === "by_chunk"
                      ? "by chunk"
                      : item}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-2 text-sm">
            Index
            <input
              type="text"
              placeholder="personal-site-RAG"
              className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm"
              value={indexName}
              onChange={(event) => onIndexNameChange(event.target.value)}
            />
          </label>
          <p className="sm:col-span-2 text-xs text-(--ink-muted)">
            Namespace routes manually. Auto or by chunk bypass namespace.
          </p>
        </div>

        <label className="grid gap-2 text-sm">
          Metadata JSON (optional)
          <textarea
            rows={4}
            placeholder='{"document_title":"Company Handbook","source_system":"upload"}'
            className="rounded-2xl border border-black/10 bg-white px-3 py-3 font-mono text-xs leading-6"
            value={metadataJson}
            onChange={(event) => onMetadataJsonChange(event.target.value)}
          />
        </label>
        {metadataJsonError ? (
          <p className="text-xs text-[#b91c1c]">{metadataJsonError}</p>
        ) : null}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-(--ink-muted)">
          Keep JSON valid. API returns a job_id for status polling.
        </p>
        <button
          type="submit"
          className="h-11 rounded-full bg-foreground px-6 text-sm font-semibold text-white transition hover:-translate-y-px hover:bg-black disabled:cursor-not-allowed disabled:bg-black/40"
          disabled={isSubmitDisabled}
        >
          {isSubmitting ? "Uploading..." : "Upload & Enqueue"}
        </button>
      </div>

      <div className="mt-4 grid gap-2 text-xs text-(--ink-muted)">
        <span>
          {isBaseUrlMissing
            ? "Set NEXT_PUBLIC_RAG_API_BASE_URL to enable uploads."
            : `API base: ${apiBaseUrl}`}
        </span>
      </div>
    </form>
  );
}
