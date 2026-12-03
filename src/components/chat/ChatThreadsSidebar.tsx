    import { Plus, MessageSquare } from "lucide-react";
import { NeuButton } from "@/components/ui-kit";
import { type BookPersona } from "@/lib/booksData";
import { cn } from "@/lib/utils";

export interface ThreadSummary {
  id: string;
  personaId: string;
  title: string;
  updatedAt: string;
}

interface ChatThreadsSidebarProps {
  personas: BookPersona[];
  threads: ThreadSummary[];
  activeThreadId: string;
  onSelectThread: (threadId: string) => void;
  onNewChat: () => void;
}

export function ChatThreadsSidebar({
  personas,
  threads,
  activeThreadId,
  onSelectThread,
  onNewChat,
}: ChatThreadsSidebarProps) {
  return (
    <div className="h-full flex flex-col space-y-4">
      <NeuButton variant="primary" onClick={onNewChat} className="w-full">
        <Plus className="w-4 h-4" />
        <span>New chat</span>
      </NeuButton>

      <div className="flex-1 overflow-y-auto space-y-5 pr-1">
        {personas.map((persona) => {
          const personaThreads = threads.filter((t) => t.personaId === persona.id);
          if (personaThreads.length === 0) return null;

          return (
            <div key={persona.id} className="space-y-1.5">
              <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                <span>{persona.avatarEmoji}</span>
                <span>{persona.name}</span>
              </p>

              <div className="space-y-1">
                {personaThreads.map((thread) => {
                  const isActive = thread.id === activeThreadId;
                  return (
                    <button
                      key={thread.id}
                      onClick={() => onSelectThread(thread.id)}
                      className={cn(
                        "w-full text-left px-3 py-2.5 rounded-xl text-xs transition-all flex items-center gap-2 cursor-pointer",
                        isActive
                          ? "neu-pressed text-[var(--accent-primary)] font-semibold"
                          : "text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/5"
                      )}
                    >
                      <MessageSquare className="w-3.5 h-3.5 shrink-0 opacity-70" />
                      <span className="truncate">{thread.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}