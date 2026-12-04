import { useState, useMemo, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useAction } from "convex/react";
import {
  ArrowLeft,
  Send,
  PanelLeft,
  BookMarked,
  X,
  Sparkles,
  Loader2,
} from "lucide-react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { NeuButton, NeuInput } from "@/components/ui-kit";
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
import { useAuth } from "@/features/auth/AuthContext";
import { cn } from "@/lib/utils";

export function ChatRoomPage() {
  const { threadId } = useParams<{ threadId: string }>();
  const navigate = useNavigate();
  const { token } = useAuth();

  const chatId = threadId as Id<"chats">;

  const chatData = useQuery(
    api.chat.queries.getChatWithMessages,
    token && chatId ? { token, chatId } : "skip",
  );

  const startOrResumeChat = useMutation(api.chat.mutations.startOrResumeChat);
  const sendMessageAction = useAction(api.rag.askBook.sendMessage);

  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [highlightedCitationId, setHighlightedCitationId] = useState<
    string | null
  >(null);
  const [mobileDrawer, setMobileDrawer] = useState<
    "threads" | "sources" | null
  >(null);

  const [focusedCitations, setFocusedCitations] = useState<
    CitationItem[] | null
  >(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll smoothly as new messages or streamed tokens arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatData?.messages, isSending]);

  // Map DB messages -> ChatMessageItem UI format (including isStreaming)
  const uiMessages: ChatMessageItem[] = useMemo(() => {
    if (!chatData) return [];
    return chatData.messages.map((m) => ({
      id: m._id,
      role: m.role,
      content: m.content,
      isStreaming: m.isStreaming,
      timestamp: new Date(m._creationTime).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      citations: m.citations?.map((c, idx) => ({
        id: `${m._id}-cit-${idx}`,
        label: c.pageNumber ? `Page ${c.pageNumber}` : `Passage ${idx + 1}`,
        snippet: c.snippet,
      })),
    }));
  }, [chatData]);

  // Map DB bookChats -> ThreadSummary sidebar format
  const uiThreads: ThreadSummary[] = useMemo(() => {
    if (!chatData) return [];
    return chatData.bookChats.map((c) => ({
      id: c._id,
      personaId: c.personaId,
      title: c.title,
      updatedAt: new Date(c.lastMessageAt).toLocaleDateString(),
    }));
  }, [chatData]);

  // Collect citations from the latest assistant message that has citations
  const activeSources: CitationItem[] = useMemo(() => {
    if (focusedCitations && focusedCitations.length > 0)
      return focusedCitations;
    for (let i = uiMessages.length - 1; i >= 0; i--) {
      const cits = uiMessages[i].citations;
      if (cits && cits.length > 0) return cits;
    }
    return [];
  }, [uiMessages, focusedCitations]);

  if (chatData === undefined) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[var(--accent-primary)]" />
      </div>
    );
  }

  if (chatData === null) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-3">
        <p className="text-sm font-bold">Conversation not found</p>
        <NeuButton onClick={() => navigate("/library")}>
          Go to Library
        </NeuButton>
      </div>
    );
  }

  const { chat, book } = chatData;
  const activePersona =
    book.personas.find((p) => p.id === chat.personaId) || book.personas[0];

  const isActivelyStreaming = uiMessages.some((m) => m.isStreaming);

  const handleSwitchPersonaOrNew = async (
    personaId: string,
    forceNew = false,
  ) => {
    if (!token) return;
    const nextChatId = await startOrResumeChat({
      token,
      bookId: book._id,
      personaId,
      forceNew,
    });
    setFocusedCitations(null); 
    setHighlightedCitationId(null);
    navigate(`/chat/${nextChatId}`, { replace: true });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputValue.trim();
    if (!text || !token || isSending) return;

    setInputValue("");
    setFocusedCitations(null);
    setHighlightedCitationId(null);
    setIsSending(true);
    try {
      await sendMessageAction({
        token,
        chatId: chat._id,
        question: text,
      });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to get answer.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="h-full grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* 1. Left Pane: Threads Sidebar */}
      <aside className="hidden lg:block lg:col-span-3 rounded-3xl neu-flat p-4 overflow-hidden">
        <ChatThreadsSidebar
          personas={book.personas}
          threads={uiThreads}
          activeThreadId={chat._id}
          onSelectThread={(id) => navigate(`/chat/${id}`)}
          onNewChat={() => handleSwitchPersonaOrNew(activePersona.id, true)}
        />
      </aside>

      {/* 2. Center Pane: Main Conversation Area */}
      <section className="lg:col-span-6 rounded-3xl neu-flat flex flex-col overflow-hidden">
        {/* Chat Header + Persona Switcher */}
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
                  onClick={() => handleSwitchPersonaOrNew(persona.id, false)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer transition-all",
                    isSelected
                      ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)] shadow-sm"
                      : "neu-button text-[var(--text-secondary)]",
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
          {uiMessages.map((msg) => (
            <ChatMessageBubble
              key={msg.id}
              message={msg}
              personaName={activePersona.name}
              personaEmoji={activePersona.avatarEmoji}
              onSelectCitation={(cit) => {
                setFocusedCitations(msg.citations ?? null);
                setHighlightedCitationId(cit.id);
                if (window.innerWidth < 1024) setMobileDrawer("sources");
              }}
            />
          ))}

          {isSending && !isActivelyStreaming && (
            <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)] px-2">
              <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-primary)]" />
              <span>
                Searching "{book.title}" & crafting {activePersona.name}'s
                response...
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Message Composer */}
        <form
          onSubmit={handleSendMessage}
          className="p-3 sm:p-4 border-t border-[var(--border-subtle)] space-y-1.5"
        >
          <div className="flex items-center justify-between px-1 text-[11px] text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[var(--accent-primary)]" />
              Grounded Vector RAG
            </span>
            <span>{book.totalChunks ?? 0} passages indexed</span>
          </div>

          <div className="flex items-center gap-2">
            <NeuInput
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={`Ask ${activePersona.name} anything...`}
              disabled={isSending}
              className="flex-1"
            />
            <NeuButton
              type="submit"
              variant="primary"
              size="icon"
              disabled={!inputValue.trim() || isSending}
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </NeuButton>
          </div>
        </form>
      </section>

      {/* 3. Right Pane: Retrieved RAG Sources */}
      <aside className="hidden lg:block lg:col-span-3 rounded-3xl neu-flat p-4 overflow-hidden">
        <ChatSourcesPanel
          sources={activeSources}
          highlightedId={highlightedCitationId}
        />
      </aside>

      {/* Mobile Slide-Over Drawer */}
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
                  threads={uiThreads}
                  activeThreadId={chat._id}
                  onSelectThread={(id) => {
                    navigate(`/chat/${id}`);
                    setMobileDrawer(null);
                  }}
                  onNewChat={() => {
                    handleSwitchPersonaOrNew(activePersona.id, true);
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
