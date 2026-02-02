import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

type TextUploadCardProps = {
  onAddFile: (file: File) => void;
};

type TextFormat = "txt" | "markdown";

const formatOptions: Array<{ label: string; value: TextFormat }> = [
  { label: "markdown", value: "markdown" },
  { label: "txt", value: "txt" },
];

const getExtension = (format: TextFormat) =>
  format === "markdown" ? "md" : "txt";

const getMimeType = (format: TextFormat) =>
  format === "markdown" ? "text/markdown" : "text/plain";

const buildDefaultFilename = (format: TextFormat) => {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  return `pasted-${stamp}.${getExtension(format)}`;
};

export default function TextUploadCard({ onAddFile }: TextUploadCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [textValue, setTextValue] = useState("");
  const [format, setFormat] = useState<TextFormat>("markdown");
  const [filename, setFilename] = useState("");
  const [error, setError] = useState<string | null>(null);

  const resolvedFilename = useMemo(() => {
    if (!filename.trim()) return buildDefaultFilename(format);
    const extension = getExtension(format);
    return filename.trim().toLowerCase().endsWith(`.${extension}`)
      ? filename.trim()
      : `${filename.trim()}.${extension}`;
  }, [filename, format]);

  const handleOpen = () => {
    setIsOpen(true);
    setError(null);
  };

  const handleClose = () => {
    setIsOpen(false);
    setTextValue("");
    setFilename("");
    setFormat("markdown");
    setError(null);
  };

  const handleCompile = () => {
    if (!textValue.trim()) {
      setError("Paste some text before compiling.");
      return;
    }
    const file = new File([textValue], resolvedFilename, {
      type: getMimeType(format),
    });
    onAddFile(file);
    handleClose();
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <div className="rounded-2xl border border-dashed border-black/15 bg-white/70 p-4">
      <div className="flex items-center justify-between gap-3 text-sm">
        <div>
          <div className="font-semibold">Quick text upload</div>
          <div className="text-xs text-(--ink-muted)">
            Paste text and compile it into a file.
          </div>
        </div>
        <button
          type="button"
          onClick={handleOpen}
          className="grid h-11 w-11 place-items-center rounded-full border border-black/10 bg-white text-lg text-(--ink-muted) transition hover:border-black/30 hover:text-foreground"
          aria-label="Add text upload"
        >
          +
        </button>
      </div>

      {isOpen && isMounted
        ? createPortal(
            <div
              className="fixed inset-0 z-50 grid place-items-center bg-black/30 px-4"
              onClick={handleClose}
            >
              <div
                className="w-full max-w-xl rounded-3xl border border-black/10 bg-white p-6 shadow-[0_30px_80px_rgba(12,16,20,0.2)]"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold">Compile text</h3>
                    <p className="text-xs text-(--ink-muted)">
                      Choose a format and add it to the upload list.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-full border border-black/10 px-3 py-1 text-xs text-(--ink-muted) transition hover:border-black/30 hover:text-foreground"
                  >
                    Close
                  </button>
                </div>

                <div className="mt-5 grid gap-4">
                  <label className="grid gap-2 text-sm">
                    File name (optional)
                    <input
                      type="text"
                      placeholder="meeting-notes"
                      className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm"
                      value={filename}
                      onChange={(event) => setFilename(event.target.value)}
                    />
                  </label>

                  <label className="grid gap-2 text-sm">
                    Format
                    <select
                      className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm"
                      value={format}
                      onChange={(event) =>
                        setFormat(event.target.value as TextFormat)
                      }
                    >
                      {formatOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="grid gap-2 text-sm">
                    Text to compile
                    <textarea
                      rows={8}
                      className="rounded-2xl border border-black/10 bg-white px-3 py-3 font-mono text-xs leading-6"
                      placeholder="Paste plain text or markdown here..."
                      value={textValue}
                      onChange={(event) => setTextValue(event.target.value)}
                    />
                  </label>
                  {error ? (
                    <p className="text-xs text-[#b91c1c]">{error}</p>
                  ) : null}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-(--ink-muted)">
                    Output: {resolvedFilename}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="rounded-full border border-black/10 px-4 py-2 text-xs text-(--ink-muted) transition hover:border-black/30 hover:text-foreground"
                      onClick={handleClose}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-white transition hover:-translate-y-px hover:bg-black"
                      onClick={handleCompile}
                    >
                      Compile & Add
                    </button>
                  </div>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
