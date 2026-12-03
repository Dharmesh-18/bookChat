import { useRef, useState } from "react";
import { UploadCloud, FileText, AlertCircle } from "lucide-react";
import { NeuButton } from "@/components/ui-kit";
import { cn } from "@/lib/utils";

interface BookUploadDropzoneProps {
  onFileSelected: (file: File) => void;
  disabled?: boolean;
}

const MAX_FILE_SIZE_MB = 15;

export function BookUploadDropzone({
  onFileSelected,
  disabled = false,
}: BookUploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateAndEmit = (file?: File) => {
    if (!file) return;
    setError(null);

    if (file.type !== "application/pdf") {
      setError("Only PDF files are supported right now.");
      return;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`File size must be under ${MAX_FILE_SIZE_MB} MB.`);
      return;
    }

    onFileSelected(file);
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (!disabled) validateAndEmit(e.dataTransfer.files?.[0]);
        }}
        onClick={() => !disabled && inputRef.current?.click()}
        className={cn(
          "rounded-3xl p-8 sm:p-12 text-center transition-all cursor-pointer border-2 border-dashed",
          isDragging
            ? "neu-pressed border-[var(--accent-primary)] scale-[0.99]"
            : "neu-flat border-[var(--accent-primary)]/35 hover:border-[var(--accent-primary)]",
          disabled && "opacity-60 cursor-not-allowed"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          disabled={disabled}
          onChange={(e) => {
            validateAndEmit(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        <div className="w-14 h-14 rounded-2xl neu-pressed mx-auto mb-4 flex items-center justify-center text-[var(--accent-primary)]">
          <UploadCloud className="w-7 h-7" />
        </div>

        <h3 className="text-base sm:text-lg font-bold">
          Drag & drop your book here
        </h3>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-md mx-auto">
          PDF up to {MAX_FILE_SIZE_MB} MB. We will extract chapters, index concepts, and discover key characters automatically.
        </p>

        <div className="mt-5">
          <NeuButton
            type="button"
            variant="primary"
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
          >
            <FileText className="w-4 h-4" /> Browse PDF
          </NeuButton>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-xs text-red-500 px-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}