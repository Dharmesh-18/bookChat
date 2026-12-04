import { BookOpen } from "lucide-react";
import { FormattedMessage } from "./FormattedMessage";

export interface CitationItem {
  id: string;
  label: string;
  snippet: string;
}

export interface ChatMessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: CitationItem[];
  isStreaming?: boolean;
  timestamp: string;
}

interface ChatMessageBubbleProps {
  message: ChatMessageItem;
  personaName: string;
  personaEmoji: string;
  onSelectCitation?: (citation: CitationItem) => void;
}

export function ChatMessageBubble({
  message,
  personaName,
  personaEmoji,
  onSelectCitation,
}: ChatMessageBubbleProps) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[82%] sm:max-w-[72%] rounded-2xl rounded-tr-sm px-4 py-3 bg-[var(--accent-primary)] text-[var(--accent-foreground)] shadow-sm">
          <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
            {message.content}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      {/* Persona Avatar */}
      <div className="w-8 h-8 rounded-xl neu-flat-sm flex items-center justify-center text-base shrink-0 mt-0.5">
        {personaEmoji}
      </div>

      {/* Assistant Bubble */}
      <div className="max-w-[85%] sm:max-w-[78%] rounded-2xl rounded-tl-sm neu-flat-sm p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            {personaName}
          </span>
          <span className="text-[10px] text-[var(--text-secondary)]">
            {message.timestamp}
          </span>
        </div>

        {/* Rich Formatted Markdown + Inline Page Badges */}
        <FormattedMessage
          content={message.content}
          isStreaming={message.isStreaming}
        />

        {/* Grounded Source Citations (shown once streaming completes) */}
        {!message.isStreaming &&
          message.citations &&
          message.citations.length > 0 && (
            <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-1.5">
              {message.citations.map((cit) => (
                <button
                  key={cit.id}
                  type="button"
                  onClick={() => onSelectCitation?.(cit)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg neu-pressed text-[11px] font-medium text-[var(--accent-primary)] hover:opacity-85 cursor-pointer transition-all"
                >
                  <BookOpen className="w-3 h-3" />
                  <span>{cit.label}</span>
                </button>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}