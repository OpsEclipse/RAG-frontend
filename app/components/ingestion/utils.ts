export function getApiBaseUrl() {
  const base = process.env.NEXT_PUBLIC_RAG_API_BASE_URL ?? "";
  return base.endsWith("/") ? base.slice(0, -1) : base;
}

export function getFileId(file: File) {
  return `${file.name}::${file.size}::${file.lastModified}::${file.type}`;
}

export function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes)) return "—";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(value < 10 ? 1 : 0)} ${units[unitIndex]}`;
}

export async function readErrorMessage(res: Response, fallback: string) {
  try {
    const payload = await res.json();
    if (payload && typeof payload.message === "string") {
      return payload.message;
    }
  } catch {
    // ignore JSON parse failures
  }
  return fallback;
}
