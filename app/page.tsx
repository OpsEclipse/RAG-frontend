"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import BackgroundOrbs from "./components/ingestion/BackgroundOrbs";
import ChecklistCard from "./components/ingestion/ChecklistCard";
import ErrorBanner from "./components/ingestion/ErrorBanner";
import IngestionForm from "./components/ingestion/IngestionForm";
import JobLookupPanel from "./components/ingestion/JobLookupPanel";
import JobStatusPanel from "./components/ingestion/JobStatusPanel";
import PageHeader from "./components/ingestion/PageHeader";
import TextUploadCard from "./components/ingestion/TextUploadCard";
import {
  DEFAULT_NAMESPACES,
  DEFAULT_STATUS_BADGE,
  POLL_INTERVAL_MS,
  STATUS_BADGE_MAP,
  TERMINAL_STATUSES,
} from "./components/ingestion/constants";
import type {
  JobSummary,
  SelectedFile,
} from "./components/ingestion/types";
import {
  getApiBaseUrl,
  getFileId,
  readErrorMessage,
} from "./components/ingestion/utils";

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

export default function Home() {
  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [namespace, setNamespace] = useState(DEFAULT_NAMESPACES[0]);
  const [indexName, setIndexName] = useState("personal-site-RAG");
  const [metadataJson, setMetadataJson] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [jobs, setJobs] = useState<JobSummary[]>([]);
  const [receivedCount, setReceivedCount] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [polling, setPolling] = useState(false);
  const [lookupJobId, setLookupJobId] = useState("");

  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const jobsRef = useRef<JobSummary[]>([]);

  const apiBaseUrl = useMemo(() => getApiBaseUrl(), []);

  const isBaseUrlMissing = apiBaseUrl.length === 0;

  const getStatusBadge = (status: string) =>
    STATUS_BADGE_MAP[status] ?? {
      ...DEFAULT_STATUS_BADGE,
      label: status || DEFAULT_STATUS_BADGE.label,
    };

  const metadataJsonError = useMemo(() => {
    if (!metadataJson.trim()) return null;
    try {
      JSON.parse(metadataJson);
      return null;
    } catch {
      return "Metadata JSON is invalid.";
    }
  }, [metadataJson]);

  const hasUploadableFiles = files.some(
    (item) => item.status === "ready" || item.status === "error"
  );

  const activeFiles = files.filter(
    (item) => item.status !== "processed" && item.status !== "failed"
  );
  const completedFiles = files.filter(
    (item) => item.status === "processed" || item.status === "failed"
  );

  const isSubmitDisabled =
    isSubmitting ||
    isBaseUrlMissing ||
    files.length === 0 ||
    !hasUploadableFiles ||
    !indexName.trim() ||
    !!metadataJsonError;

  const resolvedRoutingMode =
    namespace === "by_chunk"
      ? "per_chunk"
      : namespace === "auto"
        ? "auto"
        : "manual";

  useEffect(() => {
    jobsRef.current = jobs;
  }, [jobs]);

  useEffect(() => {
    const hasActiveJobs = jobs.some(
      (job) =>
        !TERMINAL_STATUSES.has(job.status) &&
        !job.status.toLowerCase().startsWith("error:")
    );
    if (hasActiveJobs) {
      startPolling();
    } else {
      stopPolling();
    }
  }, [jobs]);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
      }
    };
  }, []);

  const startPolling = () => {
    if (pollTimerRef.current) return;
    setPolling(true);
    pollTimerRef.current = setInterval(() => {
      void pollActiveJobs();
    }, POLL_INTERVAL_MS);
  };

  const stopPolling = () => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
    setPolling(false);
  };

  const updateJobSummary = (jobId: string, next: JobSummary) => {
    setJobs((prev) => {
      const index = prev.findIndex((job) => job.job_id === jobId);
      if (index === -1) {
        return [next, ...prev];
      }
      const updated = [...prev];
      updated[index] = next;
      return updated;
    });
  };

  const pollActiveJobs = async () => {
    const activeJobs = jobsRef.current.filter(
      (job) =>
        !TERMINAL_STATUSES.has(job.status) &&
        !job.status.toLowerCase().startsWith("error:")
    );
    if (activeJobs.length === 0) {
      stopPolling();
      return;
    }
    await Promise.all(
      activeJobs.map((job) => fetchJobStatus(job.job_id, true))
    );
  };

  const fetchJobStatus = async (jobId: string, silent = false) => {
    try {
      const res = await fetch(`/api/ingest/${jobId}`);

      if (!res.ok) {
        const message = await readErrorMessage(res, "Job lookup failed");
        updateJobSummary(jobId, {
          job_id: jobId,
          filename:
            jobsRef.current.find((job) => job.job_id === jobId)?.filename ??
            "—",
          status: `error: ${message}`,
        });
        setFiles((prev) =>
          prev.map((item) =>
            item.jobId === jobId ? { ...item, status: "error" } : item
          )
        );
        if (!silent) {
          setErrorMessage(message);
        }
        return null;
      }

      const data: IngestJobRecord = await res.json();
      updateJobSummary(jobId, {
        job_id: data.job_id,
        filename: data.filename,
        status: data.status,
      });
      setFiles((prev) =>
        prev.map((item) => {
          if (
            item.jobId === data.job_id ||
            (!item.jobId && item.file.name === data.filename)
          ) {
            const nextStatus = TERMINAL_STATUSES.has(data.status)
              ? data.status === "completed"
                ? "processed"
                : "failed"
              : "queued";
            return {
              ...item,
              jobId: data.job_id,
              status: nextStatus,
            };
          }
          return item;
        })
      );
      setErrorMessage(null);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to load job status.";
      updateJobSummary(jobId, {
        job_id: jobId,
        filename:
          jobsRef.current.find((job) => job.job_id === jobId)?.filename ??
          "—",
        status: `error: ${message}`,
      });
      setFiles((prev) =>
        prev.map((item) =>
          item.jobId === jobId ? { ...item, status: "error" } : item
        )
      );
      if (!silent) {
        setErrorMessage(message);
      }
      return null;
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (files.length === 0 || !indexName.trim()) {
      setErrorMessage("Upload requires at least one file and index.");
      return;
    }

    const uploadableFiles = files.filter(
      (item) => item.status === "ready" || item.status === "error"
    );

    if (uploadableFiles.length === 0) {
      setErrorMessage("All selected files are already processed.");
      return;
    }

    if (metadataJsonError) {
      setErrorMessage(metadataJsonError);
      return;
    }

    if (!apiBaseUrl) {
      setErrorMessage("Missing NEXT_PUBLIC_RAG_API_BASE_URL.");
      return;
    }

    if (
      resolvedRoutingMode === "manual" &&
      (!namespace.trim() || namespace === "auto" || namespace === "by_chunk")
    ) {
      setErrorMessage("Manual routing requires a namespace.");
      return;
    }

    if (
      resolvedRoutingMode !== "manual" &&
      namespace !== "auto" &&
      namespace !== "by_chunk"
    ) {
      setErrorMessage("Clear namespace unless using manual routing.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setFiles((prev) =>
      prev.map((item) =>
        uploadableFiles.some((uploadable) => uploadable.id === item.id)
          ? { ...item, status: "queued" }
          : item
      )
    );

    const formData = new FormData();
    uploadableFiles.forEach((selectedFile) => {
      formData.append("file", selectedFile.file);
    });
    if (namespace !== "auto" && namespace !== "by_chunk") {
      formData.append("namespace", namespace.trim());
    }
    formData.append("index", indexName.trim());

    if (metadataJson.trim()) {
      formData.append("metadata_json", metadataJson.trim());
    }

    formData.append("routing_mode", resolvedRoutingMode);

    try {
      const res = await fetch("/api/ingest", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const message = await readErrorMessage(res, "Ingest request failed");
        throw new Error(message);
      }

      const payload = await res.json();
      const received =
        typeof payload?.received_count === "number"
          ? payload.received_count
          : typeof payload?.receivedCount === "number"
            ? payload.receivedCount
            : 0;
      const jobList = Array.isArray(payload?.jobs)
        ? payload.jobs
            .filter(
              (job: JobSummary) =>
                job &&
                typeof job.job_id === "string" &&
                typeof job.filename === "string"
            )
            .map((job: JobSummary) => ({
              job_id: job.job_id,
              filename: job.filename,
              status: job.status ?? "queued",
            }))
        : [];

      if (jobList.length === 0) {
        throw new Error("Ingest accepted but no jobs returned.");
      }

      const data: IngestAccepted = {
        jobs: jobList,
        received_count: received,
      };
      setJobs(data.jobs);
      setReceivedCount(data.received_count);
      setLookupJobId(data.jobs[0]?.job_id ?? "");
      setFiles((prev) => {
        const next = [...prev];
        const unmatched = [...data.jobs];
        for (let i = 0; i < next.length; i += 1) {
          const item = next[i];
          if (item.status !== "queued") continue;
          const matchIndex = unmatched.findIndex(
            (job) => job.filename === item.file.name
          );
          if (matchIndex === -1) continue;
          const job = unmatched.splice(matchIndex, 1)[0];
          const terminalStatus = TERMINAL_STATUSES.has(job.status)
            ? job.status
            : "queued";
          next[i] = {
            ...item,
            jobId: job.job_id,
            status:
              terminalStatus === "completed"
                ? "processed"
                : terminalStatus === "failed"
                  ? "failed"
                  : "queued",
          };
        }
        return next;
      });
      setErrorMessage(null);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Upload failed."
      );
      setFiles((prev) =>
        prev.map((item) =>
          uploadableFiles.some((uploadable) => uploadable.id === item.id)
            ? { ...item, status: "error" }
            : item
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLookup = async () => {
    const jobId = lookupJobId.trim();
    if (!jobId) {
      setErrorMessage("Enter a job ID to check status.");
      return;
    }

    setErrorMessage(null);
    const data = await fetchJobStatus(jobId);
    if (data) {
      updateJobSummary(jobId, {
        job_id: data.job_id,
        filename: data.filename,
        status: data.status,
      });
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files ?? []);
    if (selectedFiles.length === 0) return;
    setFiles((prev) => {
      const existingIds = new Set(prev.map((item) => item.id));
      const next = [...prev];
      selectedFiles.forEach((file) => {
        const id = getFileId(file);
        if (!existingIds.has(id)) {
          next.push({ id, file, status: "ready" });
          existingIds.add(id);
        }
      });
      return next;
    });
  };

  const handleAddTextFile = (file: File) => {
    setFiles((prev) => {
      const existingIds = new Set(prev.map((item) => item.id));
      const next = [...prev];
      const id = getFileId(file);
      if (!existingIds.has(id)) {
        next.push({ id, file, status: "ready" });
      }
      return next;
    });
  };

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => prev.filter((file) => file.id !== id));
  };

  const checklistItems = [
    "Confirm index (namespace optional).",
    "Keep metadata JSON valid.",
    "Polling runs every few seconds after submit.",
  ];

  return (
    <div className="relative min-h-screen overflow-hidden text-foreground">
      <BackgroundOrbs />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-12 sm:px-10 lg:px-16 lg:py-16">
        <PageHeader />
        <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <IngestionForm
            activeFiles={activeFiles}
            completedFiles={completedFiles}
            namespace={namespace}
            namespaces={DEFAULT_NAMESPACES}
            indexName={indexName}
            metadataJson={metadataJson}
            metadataJsonError={metadataJsonError}
            isSubmitting={isSubmitting}
            isSubmitDisabled={isSubmitDisabled}
            isBaseUrlMissing={isBaseUrlMissing}
            apiBaseUrl={apiBaseUrl}
            onSubmit={handleSubmit}
            onFileChange={handleFileChange}
            onNamespaceChange={setNamespace}
            onIndexNameChange={setIndexName}
            onMetadataJsonChange={setMetadataJson}
            onRemoveFile={handleRemoveFile}
          />

          <aside className="fade-up flex flex-col gap-6">
            <JobStatusPanel
              jobs={jobs}
              receivedCount={receivedCount}
              polling={polling}
              getStatusBadge={getStatusBadge}
            />
            <JobLookupPanel
              lookupJobId={lookupJobId}
              onLookup={handleLookup}
              onLookupJobIdChange={setLookupJobId}
            />
            <ChecklistCard items={checklistItems} />
            <TextUploadCard onAddFile={handleAddTextFile} />
            <ErrorBanner message={errorMessage} />
          </aside>
        </section>
      </main>
    </div>
  );
}
