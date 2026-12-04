import { useEffect, useRef } from "react";
import { BookMarked } from "lucide-react";
import { type CitationItem } from "./ChatMessageBubble";
import { cn } from "@/lib/utils";

interface ChatSourcesPanelProps {
  sources: CitationItem[];
  highlightedId?: string | null;
}

export function ChatSourcesPanel({
  sources,
  highlightedId,
}: ChatSourcesPanelProps) {
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!highlightedId) return;
    const targetEl = cardRefs.current[highlightedId];
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [highlightedId, sources]);

  return (
    <div className="h-full flex flex-col space-y-3">
      <div className="flex items-center gap-2 px-1">
        <BookMarked className="w-4 h-4 text-[var(--accent-primary)]" />
        <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          Sources from the book
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {sources.length === 0 ? (
          <div className="rounded-2xl neu-pressed p-4 text-center">
            <p className="text-xs text-[var(--text-secondary)]">
              Ask a question to inspect retrieved book passages here.
            </p>
          </div>
        ) : (
          sources.map((src) => {
            const isHighlighted = src.id === highlightedId;
            return (
              <div
                key={src.id}
                ref={(el) => {
                  cardRefs.current[src.id] = el;
                }}
                className={cn(
                  "rounded-2xl p-3.5 space-y-1.5 transition-all duration-300",
                  isHighlighted
                    ? "neu-pressed ring-2 ring-[var(--accent-primary)] scale-[1.01]"
                    : "neu-flat-sm"
                )}
              >
                <p className="text-xs font-bold text-[var(--accent-primary)]">
                  {src.label}
                </p>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  “{src.snippet}”
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}