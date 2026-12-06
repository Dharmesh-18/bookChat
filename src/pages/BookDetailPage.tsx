import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "convex/react";
import { ArrowLeft, MessageSquare, Plus, Clock, Loader2 } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { NeuButton, NeuCard } from "@/components/ui-kit";
import { STARTER_GLOBAL_BOOKS } from "@/lib/booksData";
import { useAuth } from "@/features/auth/AuthContext";
import { cn } from "@/lib/utils";

export function BookDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { token } = useAuth();

  // Check Convex DB first (for uploaded books or seeded global books)
  const dbResult = useQuery(
    api.books.queries.getBookById,
    token && id ? { token, bookId: id } : "skip",
  );
  const startOrResumeChat = useMutation(api.chat.mutations.startOrResumeChat);

  // Fallback to local starter catalog for preview books not yet seeded in DB
  const starterBook = STARTER_GLOBAL_BOOKS.find((b) => b._id === id);
  const book = dbResult?.book ?? starterBook;

  const [selectedPersonaId, setSelectedPersonaId] = useState<string>("default");
  const [isStarting, setIsStarting] = useState(false);

  if (dbResult === undefined && !starterBook) {
    return (
      <div className="py-16 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[var(--accent-primary)]" />
      </div>
    );
  }

  if (!book) {
    return (
      <NeuCard className="p-10 text-center space-y-4">
        <p className="text-base font-bold">Book not found</p>
        <NeuButton onClick={() => navigate("/")}>Back to Library</NeuButton>
      </NeuCard>
    );
  }

  const activePersona =
    book.personas.find((p) => p.id === selectedPersonaId) || book.personas[0];

  const isRealDbBook = Boolean(dbResult?.book);
  const recentChats = dbResult?.recentChats ?? [];

  const handleStartChat = async (mode: "resume" | "new") => {
    if (!token) return;

    if (!isRealDbBook) {
      alert(
        "This starter book is not indexed in Convex yet. Please upload a PDF in 'My Library' to chat with real RAG!",
      );
      return;
    }

    try {
      setIsStarting(true);
      const chatId = await startOrResumeChat({
        token,
        bookId: dbResult!.book._id,
        personaId: activePersona.id,
        forceNew: mode === "new",
      });
      navigate(`/chat/${chatId}`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not start chat.");
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <NeuButton size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4" /> Back
        </NeuButton>
      </div>

      <NeuCard className="p-6 sm:p-8">
        <div className="grid md:grid-cols-12 gap-8 items-start">
          {/* Left: Book Cover */}
          <div className="md:col-span-4">
            {"coverImageUrl" in book && book.coverImageUrl ? (
              <div className="aspect-[3/4] w-full max-w-[260px] mx-auto rounded-2xl neu-flat overflow-hidden">
                <img
                  src={book.coverImageUrl}
                  alt={book.title}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div
                className={cn(
                  "aspect-[3/4] w-full max-w-[260px] mx-auto rounded-2xl neu-pressed bg-gradient-to-br flex flex-col items-center justify-center p-6 text-center",
                  "coverGradient" in book
                    ? book.coverGradient
                    : "from-indigo-500/15 to-purple-500/10",
                )}
              >
                <span className="text-6xl sm:text-7xl mb-4">
                  {book.coverEmoji || "📘"}
                </span>
                <span className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
                  {"totalPages" in book && book.totalPages
                    ? `${book.totalPages} Pages`
                    : "Personal Book"}
                </span>
              </div>
            )}
          </div>

          {/* Right: Metadata, Persona Picker & Actions */}
          <div className="md:col-span-8 space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {book.title}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1.5 font-medium">
                {book.author}
                {"totalChunks" in book && book.totalChunks
                  ? ` • ${book.totalChunks} indexed passages`
                  : ""}
              </p>
              <p className="text-sm text-[var(--text-primary)]/90 mt-3 leading-relaxed">
                {book.description}
              </p>
            </div>

            {/* Persona Picker */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                Talk to
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {book.personas.map((persona) => {
                  const isSelected = persona.id === activePersona.id;
                  return (
                    <button
                      key={persona.id}
                      onClick={() => setSelectedPersonaId(persona.id)}
                      className={cn(
                        "flex items-center gap-3 p-3.5 rounded-2xl text-left transition-all cursor-pointer",
                        isSelected
                          ? "neu-pressed ring-2 ring-[var(--accent-primary)]"
                          : "neu-button",
                      )}
                    >
                      <span className="text-2xl shrink-0">
                        {persona.avatarEmoji}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold truncate">
                          {persona.name}
                        </p>
                        <p className="text-[11px] text-[var(--text-secondary)] truncate">
                          {persona.role}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chat Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <NeuButton
                variant="primary"
                size="lg"
                disabled={isStarting}
                onClick={() => handleStartChat("resume")}
              >
                {isStarting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <MessageSquare className="w-4 h-4" />
                )}
                <span>Talk with {activePersona.name}</span>
              </NeuButton>

              <NeuButton
                size="lg"
                disabled={isStarting}
                onClick={() => handleStartChat("new")}
              >
                <Plus className="w-4 h-4" />
                <span>New chat</span>
              </NeuButton>
            </div>

            {/* Recent Threads with this Book */}
            {recentChats.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Recent threads with this book
                </h2>
                <div className="space-y-2">
                  {recentChats.map((c) => {
                    const p =
                      book.personas.find((item) => item.id === c.personaId) ||
                      book.personas[0];
                    return (
                      <div
                        key={c._id}
                        onClick={() => navigate(`/chat/${c._id}`)}
                        className="p-3.5 rounded-xl neu-flat-sm flex items-center justify-between gap-3 cursor-pointer hover:text-[var(--accent-primary)] transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-semibold truncate">
                            {c.title}
                          </p>
                          <p className="text-[11px] text-[var(--text-secondary)] flex items-center gap-1.5 mt-0.5">
                            <Clock className="w-3 h-3" />
                            <span>
                              {p.avatarEmoji} {p.name}
                            </span>
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </NeuCard>
    </div>
  );
}
