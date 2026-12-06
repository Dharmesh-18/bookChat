import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { useNavigate } from "react-router-dom";
import { BookOpen, AlertCircle, MessageSquare, Trash2 } from "lucide-react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { NeuButton, NeuCard } from "@/components/ui-kit";
import { ProgressBar } from "@/components/ui-kit/ProgressBar";
import { ConfirmModal } from "@/components/ui-kit/ConfirmModal";
import { BookUploadDropzone } from "@/components/library/BookUploadDropzone";
import { uploadFileWithProgress } from "@/lib/uploadWithProgress";
import { useAuth } from "@/features/auth/AuthContext";
import { generatePdfCoverImage } from "@/lib/pdfCover";

export function MyLibraryPage() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const myBooks = useQuery(
    api.books.queries.getMyBooks,
    token ? { token } : "skip",
  );
  const generateUploadUrl = useMutation(api.books.mutations.generateUploadUrl);
  const createBookFromUpload = useMutation(
    api.books.mutations.createBookFromUpload,
  );
  const deleteBook = useMutation(api.books.mutations.deleteBook);

  const [uploadPercent, setUploadPercent] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [bookToDelete, setBookToDelete] = useState<{
    id: Id<"books">;
    title: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const isUploading = uploadPercent !== null;

  const handleFileUpload = async (file: File) => {
    if (!token) return;
    setUploadPercent(0);
    setUploadError(null);

    try {
      // 1. Render Page 1 thumbnail in browser (fast, ~30KB)
      const coverFile = await generatePdfCoverImage(file);

      // 2. Upload PDF binary with progress bar
      const postUrl = await generateUploadUrl({ token });
      const { storageId } = await uploadFileWithProgress(postUrl, file, (pct) =>
        setUploadPercent(pct),
      );

      // 3. Upload cover image if generated
      let coverImageId: Id<"_storage"> | undefined;
      if (coverFile) {
        const coverUploadUrl = await generateUploadUrl({ token });
        const coverRes = await fetch(coverUploadUrl, {
          method: "POST",
          headers: { "Content-Type": coverFile.type },
          body: coverFile,
        });
        if (coverRes.ok) {
          const data = (await coverRes.json()) as { storageId: string };
          coverImageId = data.storageId as Id<"_storage">;
        }
      }

      // 4. Create Book Record
      await createBookFromUpload({
        token,
        title: file.name,
        fileStorageId: storageId as Id<"_storage">,
        coverImageId,
      });
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Upload failed. Please try again.",
      );
    } finally {
      setUploadPercent(null);
    }
  };

  const confirmDeleteBook = async () => {
    if (!token || !bookToDelete) return;
    setIsDeleting(true);
    try {
      await deleteBook({ token, bookId: bookToDelete.id });
      setBookToDelete(null);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Failed to delete book.",
      );
    } finally {
      setIsDeleting(false);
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
          Books:{" "}
          <strong className="text-[var(--text-primary)]">
            {myBooks?.length ?? 0}
          </strong>
        </span>
      </div>

      {/* Drag & Drop Upload Zone */}
      <BookUploadDropzone
        onFileSelected={handleFileUpload}
        disabled={isUploading}
      />

      {/* Deterministic File Upload Progress Bar */}
      {uploadPercent !== null && (
        <NeuCard className="p-4">
          <ProgressBar
            value={uploadPercent}
            label="Uploading PDF to secure cloud storage..."
          />
        </NeuCard>
      )}

      {uploadError && (
        <NeuCard
          variant="subtle"
          className="flex items-center gap-2.5 text-xs sm:text-sm text-red-500"
        >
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
          <p className="text-xs text-[var(--text-secondary)]">
            Loading your books...
          </p>
        ) : myBooks.length === 0 ? (
          <NeuCard className="p-8 text-center">
            <BookOpen className="w-7 h-7 mx-auto text-[var(--text-secondary)] mb-2 opacity-60" />
            <p className="text-sm font-semibold">No books uploaded yet</p>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Drop a PDF above to start building your personal knowledge
              library.
            </p>
          </NeuCard>
        ) : (
          <div className="space-y-3">
            {myBooks.map((book) => (
              <NeuCard key={book._id} className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-2xl neu-pressed flex items-center justify-center text-xl shrink-0">
                      {book.coverImageUrl ? (
                        <img
                          src={book.coverImageUrl}
                          alt={book.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>{book.coverEmoji || "📘"}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold truncate">
                        {book.title}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">
                        {book.status === "ready" &&
                          `${book.totalPages ?? 0} pages indexed`}
                        {book.status === "failed" &&
                          (book.errorMessage || "Processing failed")}
                        {book.status === "processing" &&
                          "Indexing book for AI chat..."}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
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

                    <NeuButton
                      size="icon"
                      onClick={() =>
                        setBookToDelete({ id: book._id, title: book.title })
                      }
                      title="Delete Book"
                      className="text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </NeuButton>
                  </div>
                </div>

                {/* Live Horizontal RAG Indexing Progress Bar */}
                {book.status === "processing" && (
                  <ProgressBar
                    value={book.progress ?? 5}
                    label={book.processingStage || "Processing PDF..."}
                  />
                )}
              </NeuCard>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(bookToDelete)}
        title="Delete Book?"
        description={`Are you sure you want to delete "${bookToDelete?.title}"? All indexed passages and conversations with this book will be permanently deleted.`}
        confirmLabel="Delete"
        variant="danger"
        isLoading={isDeleting}
        onCancel={() => setBookToDelete(null)}
        onConfirm={confirmDeleteBook}
      />
    </div>
  );
}
