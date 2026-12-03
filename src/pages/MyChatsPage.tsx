import { useNavigate } from "react-router-dom";
import { MessageSquare, ArrowRight, BookOpen } from "lucide-react";
import { NeuButton, NeuCard } from "@/components/ui-kit";
import { STARTER_GLOBAL_BOOKS } from "@/lib/booksData";

export function MyChatsPage() {
  const navigate = useNavigate();

  // Sample active conversations (will be replaced by Convex getUserThreads query in Milestone 4)
  const sampleChats = [
    {
      threadId: "gita-krishna",
      bookTitle: "Shrimad Bhagavad Gita",
      personaName: "Lord Krishna",
      personaEmoji: "🦚",
      lastMessage: "What is karma yoga and how do I practice detachment?",
      updatedAt: "Ready to chat",
    },
    {
      threadId: "meditations-marcus",
      bookTitle: "Meditations",
      personaName: "Marcus Aurelius",
      personaEmoji: "🏛️",
      lastMessage: "How to stay calm when people around me are chaotic?",
      updatedAt: "Ready to chat",
    },
  ];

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

        <NeuButton size="sm" onClick={() => navigate("/")}>
          <BookOpen className="w-4 h-4" /> Browse Books
        </NeuButton>
      </div>

      {sampleChats.length === 0 ? (
        <NeuCard className="p-10 text-center space-y-3">
          <MessageSquare className="w-8 h-8 mx-auto text-[var(--accent-primary)]" />
          <p className="text-sm font-bold">No conversations yet</p>
          <p className="text-xs text-[var(--text-secondary)]">
            Pick a book from the library to start your first chat.
          </p>
          <NeuButton variant="primary" onClick={() => navigate("/")}>
            Explore Library
          </NeuButton>
        </NeuCard>
      ) : (
        <div className="space-y-3">
          {sampleChats.map((chat) => (
            <NeuCard
              key={chat.threadId}
              onClick={() => navigate(`/chat/${chat.threadId}`)}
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
                    <span className="text-[11px] text-[var(--text-secondary)]">
                      • {chat.bookTitle}
                    </span>
                  </div>
                  <p className="text-sm font-semibold truncate mt-0.5">
                    {chat.lastMessage}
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