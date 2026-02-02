export default function PageHeader() {
  return (
    <header className="fade-up flex flex-col gap-4">
      <div className="inline-flex w-fit items-center gap-2 rounded-full border border-black/10 bg-(--card) px-3 py-1 text-xs uppercase tracking-[0.2em] text-(--ink-muted) shadow-sm">
        RAG Ingestion Console
      </div>
      <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
        Upload, route, and track documents in one place.
      </h1>
      <p className="max-w-2xl text-base leading-7 text-(--ink-muted) sm:text-lg">
        Drag files into the ingestion pipeline, attach optional metadata, and
        watch job status update while your RAG index stays fresh.
      </p>
    </header>
  );
}
