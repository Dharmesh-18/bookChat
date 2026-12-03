import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MessageSquare, Plus, Clock } from "lucide-react";
import { NeuButton, NeuCard } from "@/components/ui-kit";
import { STARTER_GLOBAL_BOOKS } from "@/lib/booksData";
import { cn } from "@/lib/utils";

export function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const book = STARTER_GLOBAL_BOOKS.find((b) => b._id === id);
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>("default");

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

  // Placeholder recent threads (will be replaced by Convex query in Milestone 4)
  const sampleThreads = [
    {
      id: "demo-1",
      title: "What is the core message of this book?",
      personaName: activePersona.name,
      timeAgo: "Ready to start",
    },
  ];

  const handleStartChat = (mode: "resume" | "new") => {
    // Will call Convex getOrCreateThread mutation in Milestone 4
    navigate(`/chat/${book._id}-${activePersona.id}?mode=${mode}`);
  };

  return (
    <div className="space-y-6">
      {/* Back Navigation */}
      <div>
        <NeuButton size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4" /> Back
        </NeuButton>
      </div>

      {/* Main 2-Column Book Detail Card */}
      <NeuCard className="p-6 sm:p-8">
        <div className="grid md:grid-cols-12 gap-8 items-start">
          {/* Left: Large Book Cover */}
          <div className="md:col-span-4">
            <div
              className={cn(
                "aspect-[3/4] w-full max-w-[260px] mx-auto rounded-2xl neu-pressed bg-gradient-to-br flex flex-col items-center justify-center p-6 text-center",
                book.coverGradient
              )}
            >
              <span className="text-6xl sm:text-7xl mb-4">{book.coverEmoji}</span>
              <span className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
                {book.category}
              </span>
            </div>
          </div>

          {/* Right: Metadata, Persona Picker & Actions */}
          <div className="md:col-span-8 space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {book.title}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1.5 font-medium">
                {book.author} • {book.category} • {book.chaptersLabel}
              </p>
              <p className="text-sm text-[var(--text-primary)]/90 mt-3 leading-relaxed">
                {book.description}
              </p>
            </div>

            {/* 1. Persona Picker Chips */}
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
                          : "neu-button"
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

            {/* 2. Primary Chat Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <NeuButton
                variant="primary"
                size="lg"
                onClick={() => handleStartChat("resume")}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Talk with {activePersona.name}</span>
              </NeuButton>

              <NeuButton size="lg" onClick={() => handleStartChat("new")}>
                <Plus className="w-4 h-4" />
                <span>New chat</span>
              </NeuButton>
            </div>

            {/* 3. Recent Threads Preview */}
            <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Recent threads with this book
              </h2>
              <div className="space-y-2">
                {sampleThreads.map((thread) => (
                  <div
                    key={thread.id}
                    onClick={() => handleStartChat("resume")}
                    className="p-3.5 rounded-xl neu-flat-sm flex items-center justify-between gap-3 cursor-pointer hover:text-[var(--accent-primary)] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold truncate">
                        {thread.title}
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)] flex items-center gap-1.5 mt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>
                          {thread.personaName} • {thread.timeAgo}
                        </span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </NeuCard>
    </div>
  );
}