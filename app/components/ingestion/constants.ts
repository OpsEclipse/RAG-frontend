import type { StatusBadge } from "./types";

export const POLL_INTERVAL_MS = 3500;

export const STATUS_BADGE_MAP: Record<string, StatusBadge> = {
  queued: {
    label: "queued",
    className: "bg-[var(--accent-soft)] text-[#7c2d12]",
  },
  processing: {
    label: "processing",
    className: "bg-[#e0f2fe] text-[#075985]",
  },
  completed: {
    label: "completed",
    className: "bg-[#dcfce7] text-[#166534]",
  },
  failed: {
    label: "failed",
    className: "bg-[#fee2e2] text-[#991b1b]",
  },
};

export const DEFAULT_STATUS_BADGE: StatusBadge = {
  label: "unknown",
  className: "bg-[var(--accent-soft)] text-[#7c2d12]",
};

export const DEFAULT_NAMESPACES = [
  "auto",
  "by_chunk",
  "personal_life",
  "professional_life",
  "about_rag",
];

export const TERMINAL_STATUSES = new Set(["completed", "failed"]);
