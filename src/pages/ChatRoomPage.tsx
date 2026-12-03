import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Send,
  PanelLeft,
  BookMarked,
  X,
  Sparkles,
} from "lucide-react";
import { NeuButton, NeuInput } from "@/components/ui-kit";
import { STARTER_GLOBAL_BOOKS } from "@/lib/booksData";
import {
  ChatMessageBubble,
  type ChatMessageItem,
  type CitationItem,
} from "@/components/chat/ChatMessageBubble";
import {
  ChatThreadsSidebar,
  type ThreadSummary,
} from "@/components/chat/ChatThreadsSidebar";
import { ChatSourcesPanel } from "@/components/chat/ChatSourcesPanel";
import { cn } from "@/lib/utils";

export function ChatRoomPage() {
  const { threadId = "gita-krishna" } = useParams<{ threadId: string }>();
  const navigate = useNavigate();

  // Parse bookId & personaId from URL param (e.g. "gita-krishna")
  const [bookId, initialPersonaId] = useMemo(() => {
    const foundBook = STARTER_GLOBAL_BOOKS.find((b) =>
      threadId.startsWith(`${b._id}-`)
    );
    if (!foundBook) return ["gita", "default"];
    const pId = threadId.slice(foundBook._id.length + 1) || "default";
    return [foundBook._id, pId];
  }, [threadId]);

  const book =
    STARTER_GLOBAL_BOOKS.find((b) => b._id === bookId) ||
    STARTER_GLOBAL_BOOKS[0];

  const [activePersonaId, setActivePersonaId] = useState(initialPersonaId);
  const activePersona =
    book.personas.find((p) => p.id === activePersonaId) || book.personas[0];

  // Demo threads & messages state (will be driven by Convex queries in Milestone 4)
  const [threads, setThreads] = useState<ThreadSummary[]>([
    {
      id: `${book._id}-${activePersona.id}`,
      personaId: activePersona.id,
      title: `Conversation with ${activePersona.name}`,
      updatedAt: "Just now",
    },
  ]);

  const [messages, setMessages] = useState<ChatMessageItem[]>([
    {
      id: "welcome-1",
      role: "assistant",
      content:
        activePersona.id === "default"
          ? `Welcome. Ask me anything about "${book.title}" — I will answer strictly grounded in the text with exact citations.`
          : `Greetings, seeker. I am ${activePersona.name}. Share what weighs on your mind, and let us explore wisdom from "${book.title}".`,
      citations: [
        {
          id: "cit-1",
          label: "Chapter 2, Verse 47",
          snippet:
            "You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions.",
        },
      ],
      timestamp: "Now",
    },
  ]);

  const [inputValue, setInputValue] = useState("");
  const [highlightedCitationId, setHighlightedCitationId] = useState<
    string | null
  >(null);
  const [mobileDrawer, setMobileDrawer] = useState<"threads" | "sources" | null>(
    null
  );

  // Collect all citations from assistant messages for the Right Sources Pane
  const activeSources = useMemo(() => {
    const map = new Map<string, CitationItem>();
    messages.forEach((m) =>
      m.citations?.forEach((c) => map.set(c.id, c))
    );
    return Array.from(map.values());
  }, [messages]);

  const handleSwitchPersona = (personaId: string) => {
    setActivePersonaId(personaId);
    const nextPersona =
      book.personas.find((p) => p.id === personaId) || book.personas[0];
    const nextThreadId = `${book._id}-${personaId}`;

    setThreads((prev) => {
      if (prev.some((t) => t.id === nextThreadId)) return prev;
      return [
        {
          id: nextThreadId,
          personaId,
          title: `Talk with ${nextPersona.name}`,
          updatedAt: "Just now",
        },
        ...prev,
      ];
    });

    setMessages([
      {
        id: `intro-${Date.now()}`,
        role: "assistant",
        content:
          personaId === "default"
            ? `Switched to ${book.title} (Narrator). What would you like to ask?`
            : `I am ${nextPersona.name}. How may I guide you today?`,
        timestamp: "Now",
      },
    ]);
    navigate(`/chat/${nextThreadId}`, { replace: true });
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputValue.trim();
    if (!text) return;

    const userMsg: ChatMessageItem = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: "Now",
    };

    const replyMsg: ChatMessageItem = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      content: `[UI Preview — ${activePersona.name}]: Once Cohere RAG is connected in the next milestone, I will search "${book.title}" vectors for "${text}" and respond in ${activePersona.name}'s authentic voice.`,
      citations: [
        {
          id: `cit-${Date.now()}`,
          label: "Chapter 3, Verse 19",
          snippet:
            "Therefore, without attachment, perform your duty as a matter of obligation; for by working without attachment one attains the Supreme.",
        },
      ],
      timestamp: "Now",
    };

    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInputValue("");
  };

  return (
    <div className="h-full grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* 1. Left Pane: Threads Sidebar (Desktop) */}
      <aside className="hidden lg:block lg:col-span-3 rounded-3xl neu-flat p-4 overflow-hidden">
        <ChatThreadsSidebar
          personas={book.personas}
          threads={threads}
          activeThreadId={`${book._id}-${activePersona.id}`}
          onSelectThread={(id) => navigate(`/chat/${id}`)}
          onNewChat={() => handleSwitchPersona(activePersona.id)}
        />
      </aside>

      {/* 2. Center Pane: Main Conversation Area */}
      <section className="lg:col-span-6 rounded-3xl neu-flat flex flex-col overflow-hidden">
        {/* Chat Header + Persona Switcher Chips */}
        <div className="p-3.5 sm:p-4 border-b border-[var(--border-subtle)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <NeuButton
                size="icon"
                onClick={() => setMobileDrawer("threads")}
                className="lg:hidden"
                title="Threads"
              >
                <PanelLeft className="w-4 h-4" />
              </NeuButton>

              <NeuButton
                size="icon"
                onClick={() => navigate(`/book/${book._id}`)}
                title="Back to Book"
              >
                <ArrowLeft className="w-4 h-4" />
              </NeuButton>

              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-bold truncate">
                  {book.title}
                </h1>
                <p className="text-[11px] text-[var(--text-secondary)] truncate">
                  Talking with {activePersona.name}
                </p>
              </div>
            </div>

            <NeuButton
              size="icon"
              onClick={() => setMobileDrawer("sources")}
              className="lg:hidden"
              title="Book Sources"
            >
              <BookMarked className="w-4 h-4 text-[var(--accent-primary)]" />
            </NeuButton>
          </div>

          {/* Persona Switcher Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {book.personas.map((persona) => {
              const isSelected = persona.id === activePersona.id;
              return (
                <button
                  key={persona.id}
                  onClick={() => handleSwitchPersona(persona.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer transition-all",
                    isSelected
                      ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)] shadow-sm"
                      : "neu-button text-[var(--text-secondary)]"
                  )}
                >
                  <span>{persona.avatarEmoji}</span>
                  <span>{persona.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <ChatMessageBubble
              key={msg.id}
              message={msg}
              personaName={activePersona.name}
              personaEmoji={activePersona.avatarEmoji}
              onSelectCitation={(cit) => {
                setHighlightedCitationId(cit.id);
                if (window.innerWidth < 1024) setMobileDrawer("sources");
              }}
            />
          ))}
        </div>

        {/* Message Composer */}
        <form
          onSubmit={handleSendMessage}
          className="p-3 sm:p-4 border-t border-[var(--border-subtle)] space-y-1.5"
        >
          <div className="flex items-center justify-between px-1 text-[11px] text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[var(--accent-primary)]" />
              Grounded RAG Mode
            </span>
            <span>10/10 chats left this hour</span>
          </div>

          <div className="flex items-center gap-2">
            <NeuInput
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={`Ask ${activePersona.name} anything...`}
              className="flex-1"
            />
            <NeuButton
              type="submit"
              variant="primary"
              size="icon"
              disabled={!inputValue.trim()}
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </NeuButton>
          </div>
        </form>
      </section>

      {/* 3. Right Pane: Retrieved RAG Sources (Desktop) */}
      <aside className="hidden lg:block lg:col-span-3 rounded-3xl neu-flat p-4 overflow-hidden">
        <ChatSourcesPanel
          sources={activeSources}
          highlightedId={highlightedCitationId}
        />
      </aside>

      {/* Mobile Slide-Over Drawer for Threads / Sources */}
      {mobileDrawer && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex justify-end">
          <div className="w-80 max-w-[85vw] h-full bg-[var(--bg-base)] p-4 flex flex-col space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                {mobileDrawer === "threads" ? "Your Threads" : "Book Sources"}
              </span>
              <NeuButton size="icon" onClick={() => setMobileDrawer(null)}>
                <X className="w-4 h-4" />
              </NeuButton>
            </div>

            <div className="flex-1 overflow-hidden">
              {mobileDrawer === "threads" ? (
                <ChatThreadsSidebar
                  personas={book.personas}
                  threads={threads}
                  activeThreadId={`${book._id}-${activePersona.id}`}
                  onSelectThread={(id) => {
                    navigate(`/chat/${id}`);
                    setMobileDrawer(null);
                  }}
                  onNewChat={() => {
                    handleSwitchPersona(activePersona.id);
                    setMobileDrawer(null);
                  }}
                />
              ) : (
                <ChatSourcesPanel
                  sources={activeSources}
                  highlightedId={highlightedCitationId}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}