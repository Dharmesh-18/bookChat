import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Loader2, CheckCircle2, AlertCircle, MessageSquare } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { NeuButton, NeuCard } from "@/components/ui-kit";
import { BookUploadDropzone } from "@/components/library/BookUploadDropzone";
import { useAuth } from "@/features/auth/AuthContext";

export function MyLibraryPage() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const myBooks = useQuery(api.books.queries.getMyBooks, token ? { token } : "skip");
  const generateUploadUrl = useMutation(api.books.mutations.generateUploadUrl);
  const createBookFromUpload = useMutation(api.books.mutations.createBookFromUpload);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    if (!token) return;
    setIsUploading(true);
    setUploadError(null);

    try {
      // Step 1: Get temporary upload URL
      const postUrl = await generateUploadUrl({ token });

      // Step 2: POST raw PDF binary directly to Convex Storage
      const result = await fetch(postUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!result.ok) {
        throw new Error("Binary upload to storage failed.");
      }

      const { storageId } = (await result.json()) as { storageId: string };

      // Step 3: Save book record in Convex DB
      await createBookFromUpload({
        token,
        title: file.name,
        fileStorageId: storageId as any,
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--accent-primary)]">
            My Library
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Upload your personal PDFs and chat with them
          </p>
        </div>

        <span className="px-3 py-1.5 rounded-xl neu-pressed text-xs font-semibold text-[var(--text-secondary)]">
          Books: <strong className="text-[var(--text-primary)]">{myBooks?.length ?? 0}</strong>
        </span>
      </div>

      {/* Centered Drag & Drop Upload Zone */}
      <BookUploadDropzone onFileSelected={handleFileUpload} disabled={isUploading} />

      {isUploading && (
        <NeuCard variant="subtle" className="flex items-center gap-3 text-xs sm:text-sm">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-primary)]" />
          <span>Uploading PDF securely to cloud storage...</span>
        </NeuCard>
      )}

      {uploadError && (
        <NeuCard variant="subtle" className="flex items-center gap-2.5 text-xs sm:text-sm text-red-500">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{uploadError}</span>
        </NeuCard>
      )}

      {/* Your Uploaded Books List */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          Your Books
        </h2>

        {myBooks === undefined ? (
          <p className="text-xs text-[var(--text-secondary)]">Loading your books...</p>
        ) : myBooks.length === 0 ? (
          <NeuCard className="p-8 text-center">
            <BookOpen className="w-7 h-7 mx-auto text-[var(--text-secondary)] mb-2 opacity-60" />
            <p className="text-sm font-semibold">No books uploaded yet</p>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Drop a PDF above to start building your personal knowledge library.
            </p>
          </NeuCard>
        ) : (
          <div className="space-y-3">
            {myBooks.map((book) => (
              <NeuCard
                key={book._id}
                className="p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-2xl neu-pressed flex items-center justify-center text-xl shrink-0">
                    {book.coverEmoji || "📘"}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold truncate">{book.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">
                      {book.status === "processing" && (book.processingStage || "Processing...")}
                      {book.status === "ready" && `${book.totalPages ?? 0} pages indexed`}
                      {book.status === "failed" && (book.errorMessage || "Processing failed")}
                    </p>
                  </div>
                </div>

                {/* Status Badge / Action */}
                <div className="shrink-0">
                  {book.status === "processing" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl neu-pressed text-xs font-medium text-amber-600 dark:text-amber-400">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Processing</span>
                    </span>
                  )}

                  {book.status === "ready" && (
                    <NeuButton
                      size="sm"
                      variant="primary"
                      onClick={() => navigate(`/book/${book._id}`)}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Chat</span>
                    </NeuButton>
                  )}

                  {book.status === "failed" && (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl neu-pressed text-xs font-medium text-red-500">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Failed</span>
                    </span>
                  )}
                </div>
              </NeuCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}