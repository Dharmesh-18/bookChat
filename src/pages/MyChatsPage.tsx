import { useNavigate } from "react-router-dom";
import { useQuery } from "convex/react";
import { MessageSquare, ArrowRight, BookOpen, Loader2 } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { NeuButton, NeuCard } from "@/components/ui-kit";
import { useAuth } from "@/features/auth/AuthContext";

export function MyChatsPage() {
  const navigate = useNavigate();
  const { token } = useAuth();

  const myChats = useQuery(
    api.chat.queries.getMyChats,
    token ? { token } : "skip"
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--accent-primary)]">
            My Conversations
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Resume your discussions with books and characters
          </p>
        </div>

        <NeuButton size="sm" onClick={() => navigate("/library")}>
          <BookOpen className="w-4 h-4" /> My Books
        </NeuButton>
      </div>

      {myChats === undefined ? (
        <div className="py-12 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[var(--accent-primary)]" />
        </div>
      ) : myChats.length === 0 ? (
        <NeuCard className="p-10 text-center space-y-3">
          <MessageSquare className="w-8 h-8 mx-auto text-[var(--accent-primary)]" />
          <p className="text-sm font-bold">No conversations yet</p>
          <p className="text-xs text-[var(--text-secondary)]">
            Open any uploaded book in My Library to start your first RAG chat.
          </p>
          <NeuButton variant="primary" onClick={() => navigate("/library")}>
            Go to My Library
          </NeuButton>
        </NeuCard>
      ) : (
        <div className="space-y-3">
          {myChats.map((chat) => (
            <NeuCard
              key={chat._id}
              onClick={() => navigate(`/chat/${chat._id}`)}
              className="p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer hover:-translate-y-0.5 transition-all"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl neu-pressed flex items-center justify-center text-2xl shrink-0">
                  {chat.personaEmoji}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[var(--accent-primary)]">
                      {chat.personaName}
                    </span>
                    <span className="text-[11px] text-[var(--text-secondary)] truncate">
                      • {chat.bookTitle}
                    </span>
                  </div>
                  <p className="text-sm font-semibold truncate mt-0.5">
                    {chat.title}
                  </p>
                </div>
              </div>

              <ArrowRight className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
            </NeuCard>
          ))}
        </div>
      )}
    </div>
  );
}