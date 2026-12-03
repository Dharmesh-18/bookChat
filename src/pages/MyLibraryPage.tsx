import { useState } from "react";
import { NeuCard } from "@/components/ui-kit";
import { BookUploadDropzone } from "@/components/library/BookUploadDropzone";
import { BrandLogo } from "@/components/ui-kit/BrandLogo";

export function MyLibraryPage() {
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            My Library
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Upload your personal PDFs and chat with them
          </p>
        </div>

        <span className="px-3 py-1.5 rounded-xl neu-pressed text-xs font-semibold text-[var(--text-secondary)]">
          Uploads today: <strong className="text-[var(--text-primary)]">0/1</strong>
        </span>
      </div>

      {/* Centered Drag & Drop Upload Zone */}
      <BookUploadDropzone
        onFileSelected={(file) => setSelectedFileName(file.name)}
      />

      {selectedFileName && (
        <NeuCard variant="subtle" className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo className="w-5 h-5 text-[var(--accent-primary)]" />
            <div>
              <p className="text-sm font-semibold">{selectedFileName}</p>
              <p className="text-xs text-[var(--text-secondary)]">
                Selected — ready to connect to Convex Storage & Cohere RAG!
              </p>
            </div>
          </div>
        </NeuCard>
      )}
    </div>
  );
}