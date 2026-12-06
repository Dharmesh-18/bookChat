import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Plus,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
} from "lucide-react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { NeuButton, NeuCard, NeuInput } from "@/components/ui-kit";
import { ConfirmModal } from "@/components/ui-kit/ConfirmModal";
import { ProgressBar } from "@/components/ui-kit/ProgressBar";
import { BookUploadDropzone } from "@/components/library/BookUploadDropzone";
import { uploadFileWithProgress } from "@/lib/uploadWithProgress";
import { generatePdfCoverImage } from "@/lib/pdfCover";
import { useAuth } from "@/features/auth/AuthContext";

interface PersonaDraft {
  id: string;
  name: string;
  role: string;
  avatarEmoji: string;
  systemPrompt: string;
}

export function AdminPage() {
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const globalBooks = useQuery(api.books.queries.getGlobalBooks);
  const generateAdminUploadUrl = useMutation(
    api.books.mutations.generateAdminUploadUrl,
  );
  const createGlobalBook = useMutation(api.books.mutations.createGlobalBook);
  const deleteBook = useMutation(api.books.mutations.deleteBook);

  // Form State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [coverEmoji, setCoverEmoji] = useState("📘");
  const [description, setDescription] = useState("");

  const [personas, setPersonas] = useState<PersonaDraft[]>([
    {
      id: "default",
      name: "The Book",
      role: "Book Narrator",
      avatarEmoji: "📖",
      systemPrompt:
        "You are the voice of the book itself. Explain teachings clearly, faithfully, and with exact citations.",
    },
  ]);

  const [uploadPercent, setUploadPercent] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isPublishing = uploadPercent !== null;

  // Delete Confirmation Modal State
  const [bookToDelete, setBookToDelete] = useState<{
    id: Id<"books">;
    title: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Guard non-admin users cleanly
  if (user && user.role !== "admin") {
    return (
      <NeuCard className="max-w-lg mx-auto p-8 text-center space-y-4">
        <AlertCircle className="w-8 h-8 mx-auto text-red-500" />
        <h1 className="text-base font-bold">Admin Access Only</h1>
        <p className="text-xs text-[var(--text-secondary)]">
          You do not have permission to manage the Global Library.
        </p>
        <NeuButton onClick={() => navigate("/")}>Back to Library</NeuButton>
      </NeuCard>
    );
  }

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.pdf$/i, "").trim());
    }
  };

  const handleAddPersona = () => {
    setPersonas((prev) => [
      ...prev,
      {
        id: `persona-${Date.now()}`,
        name: "",
        role: "",
        avatarEmoji: "✨",
        systemPrompt: "",
      },
    ]);
  };

  const handleUpdatePersona = (
    index: number,
    field: keyof PersonaDraft,
    value: string,
  ) => {
    setPersonas((prev) =>
      prev.map((p, idx) => (idx === index ? { ...p, [field]: value } : p)),
    );
  };

  const handleRemovePersona = (index: number) => {
    setPersonas((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedFile) {
      setErrorMsg("Please select a PDF file first.");
      return;
    }

    const validPersonas = personas
      .filter((p) => p.name.trim() && p.systemPrompt.trim())
      .map((p) => ({
        id:
          p.id === "default"
            ? "default"
            : p.name
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-"),
        name: p.name.trim(),
        role: p.role.trim() || "Character",
        avatarEmoji: p.avatarEmoji.trim() || "✨",
        systemPrompt: p.systemPrompt.trim(),
      }));

    setUploadPercent(0);
    setErrorMsg(null);

    try {
      // 1. Render Page 1 cover thumbnail in browser
      const coverFile = await generatePdfCoverImage(selectedFile);

      // 2. Get Admin Upload URL & upload binary PDF with real-time progress
      const uploadUrl = await generateAdminUploadUrl({ token });
      const { storageId } = await uploadFileWithProgress(
        uploadUrl,
        selectedFile,
        (pct) => setUploadPercent(pct),
      );

      // 3. Upload cover image if generated
      let coverImageId: Id<"_storage"> | undefined;
      if (coverFile) {
        const coverUploadUrl = await generateAdminUploadUrl({ token });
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

      // 4. Create Global Book & trigger RAG ingestion
      await createGlobalBook({
        token,
        title,
        author,
        description,
        coverEmoji,
        coverImageId,
        fileStorageId: storageId as Id<"_storage">,
        personas: validPersonas,
      });

      // Reset form
      setSelectedFile(null);
      setTitle("");
      setAuthor("");
      setDescription("");
      setCoverEmoji("📘");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to publish.");
    } finally {
      setUploadPercent(null);
    }
  };

  const confirmDeleteGlobalBook = async () => {
    if (!token || !bookToDelete) return;
    setIsDeleting(true);
    try {
      await deleteBook({ token, bookId: bookToDelete.id });
      setBookToDelete(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--accent-primary)] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5" />
            <span>Global Library Studio</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Publish curated books & character personas visible to all readers
          </p>
        </div>
      </div>

      {/* Publish Form */}
      <form onSubmit={handlePublish}>
        <NeuCard className="p-6 space-y-6">
          <BookUploadDropzone
            onFileSelected={handleFileSelect}
            disabled={isPublishing}
          />

          {selectedFile && !isPublishing && (
            <p className="text-xs font-semibold text-[var(--accent-primary)]">
              Selected PDF: {selectedFile.name} (
              {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
            </p>
          )}

          {uploadPercent !== null && (
            <ProgressBar
              value={uploadPercent}
              label="Uploading PDF to secure cloud storage..."
            />
          )}

          {/* Metadata Fields */}
          <div className="grid sm:grid-cols-12 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">
                Emoji
              </label>
              <NeuInput
                value={coverEmoji}
                onChange={(e) => setCoverEmoji(e.target.value)}
                placeholder="📘"
                className="text-center text-lg"
              />
            </div>
            <div className="sm:col-span-5">
              <label className="block text-xs font-semibold mb-1.5">
                Book Title *
              </label>
              <NeuInput
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Shrimad Bhagavad Gita"
                required
              />
            </div>
            <div className="sm:col-span-5">
              <label className="block text-xs font-semibold mb-1.5">
                Author *
              </label>
              <NeuInput
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Maharishi Ved Vyasa"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Short Description
            </label>
            <NeuInput
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What makes this book timeless?"
            />
          </div>

          {/* Character Personas Builder */}
          <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                Character Personas ({personas.length})
              </label>
              <NeuButton type="button" size="sm" onClick={handleAddPersona}>
                <Plus className="w-3.5 h-3.5" /> Add Character
              </NeuButton>
            </div>

            <div className="space-y-3">
              {personas.map((persona, idx) => (
                <div
                  key={persona.id}
                  className="p-4 rounded-2xl neu-pressed space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--text-secondary)]">
                      Persona #{idx + 1}
                    </span>
                    {persona.id !== "default" && (
                      <button
                        type="button"
                        onClick={() => handleRemovePersona(idx)}
                        className="text-xs text-red-500 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-2">
                      <NeuInput
                        value={persona.avatarEmoji}
                        onChange={(e) =>
                          handleUpdatePersona(
                            idx,
                            "avatarEmoji",
                            e.target.value,
                          )
                        }
                        placeholder="🦚"
                        className="text-center"
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <NeuInput
                        value={persona.name}
                        onChange={(e) =>
                          handleUpdatePersona(idx, "name", e.target.value)
                        }
                        placeholder="Name (e.g. Lord Krishna)"
                        required
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <NeuInput
                        value={persona.role}
                        onChange={(e) =>
                          handleUpdatePersona(idx, "role", e.target.value)
                        }
                        placeholder="Role (e.g. Divine Guide)"
                        required
                      />
                    </div>
                  </div>

                  <NeuInput
                    value={persona.systemPrompt}
                    onChange={(e) =>
                      handleUpdatePersona(idx, "systemPrompt", e.target.value)
                    }
                    placeholder="System persona instructions (tone, voice, style)..."
                    required
                  />
                </div>
              ))}
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs text-red-500 font-medium">{errorMsg}</p>
          )}

          <div className="flex justify-end">
            <NeuButton
              type="submit"
              variant="primary"
              size="lg"
              disabled={isPublishing || !selectedFile}
            >
              {isPublishing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Uploading ({uploadPercent}%)...</span>
                </>
              ) : (
                <span>Publish to Global Library</span>
              )}
            </NeuButton>
          </div>
        </NeuCard>
      </form>

      {/* Live Global Books Management List */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          Published Global Books ({globalBooks?.length ?? 0})
        </h2>

        {globalBooks === undefined ? (
          <p className="text-xs text-[var(--text-secondary)]">Loading...</p>
        ) : globalBooks.length === 0 ? (
          <NeuCard className="p-8 text-center text-xs text-[var(--text-secondary)]">
            No global books published yet. Upload your first curated PDF above!
          </NeuCard>
        ) : (
          <div className="space-y-3">
            {globalBooks.map((book) => (
              <NeuCard key={book._id} className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-14 rounded-xl neu-pressed overflow-hidden flex items-center justify-center text-xl shrink-0">
                      {book.coverImageUrl ? (
                        <img
                          src={book.coverImageUrl}
                          alt={book.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>{book.coverEmoji || "📚"}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold truncate">
                        {book.title}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">
                        {book.author} • {book.personas.length} personas •{" "}
                        {book.status === "ready"
                          ? `${book.totalPages ?? 0} pages`
                          : book.status === "failed"
                            ? book.errorMessage || "Failed"
                            : "Indexing book..."}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {book.status === "ready" && (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        <NeuButton
                          size="sm"
                          onClick={() => navigate(`/book/${book._id}`)}
                        >
                          <MessageSquare className="w-3.5 h-3.5" /> Open
                        </NeuButton>
                      </>
                    )}
                    {book.status === "failed" && (
                      <AlertCircle className="w-4 h-4 text-red-500" />
                    )}
                    <NeuButton
                      size="icon"
                      onClick={() =>
                        setBookToDelete({ id: book._id, title: book.title })
                      }
                      title="Delete Global Book (Cascade)"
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

      {/* In-App Delete Confirmation Modal */}
      <ConfirmModal
        open={Boolean(bookToDelete)}
        title="Delete Global Book?"
        description={`Are you sure you want to delete "${bookToDelete?.title}"? All indexed vector passages, active user conversations, and messages linked to this book will be permanently removed.`}
        confirmLabel="Delete Book"
        variant="danger"
        isLoading={isDeleting}
        onCancel={() => setBookToDelete(null)}
        onConfirm={confirmDeleteGlobalBook}
      />
    </div>
  );
}