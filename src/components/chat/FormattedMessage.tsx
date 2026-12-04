import React from "react";

interface FormattedMessageProps {
  content: string;
  isStreaming?: boolean;
}

// Parses **bold**, *italic*, and [Page 12] inline tokens safely
function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|\[Page[^\]]+\])/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[var(--text-primary)]">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }

    if (part.startsWith("[Page") && part.endsWith("]")) {
      return (
        <span
          key={idx}
          className="inline-block mx-0.5 px-1.5 py-0.2 rounded-md neu-pressed text-[11px] font-semibold text-[var(--accent-primary)]"
        >
          {part.slice(1, -1)}
        </span>
      );
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function FormattedMessage({
  content,
  isStreaming,
}: FormattedMessageProps) {
  const lines = content.split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: { ordered: boolean; items: { num?: string; text: string }[] } | null =
    null;

  const flushList = (keySuffix: number) => {
    if (!listItems) return;
    if (listItems.ordered) {
      blocks.push(
        <ol key={`ol-${keySuffix}`} className="space-y-2 pl-1">
          {listItems.items.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="font-bold text-[var(--accent-primary)] shrink-0">
                {item.num}.
              </span>
              <span className="flex-1">{renderInlineFormatting(item.text)}</span>
            </li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul key={`ul-${keySuffix}`} className="space-y-1.5 pl-1">
          {listItems.items.map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-[var(--accent-primary)] font-bold shrink-0">
                •
              </span>
              <span className="flex-1">{renderInlineFormatting(item.text)}</span>
            </li>
          ))}
        </ul>
      );
    }
    listItems = null;
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();

    if (!line) {
      flushList(index);
      return;
    }

    // Numbered list item: e.g. "1. **Focus on Control**: ..."
    const orderedMatch = line.match(/^(\d+)\.\s+(.*)$/);
    if (orderedMatch) {
      if (listItems && !listItems.ordered) flushList(index);
      if (!listItems) listItems = { ordered: true, items: [] };
      listItems.items.push({ num: orderedMatch[1], text: orderedMatch[2] });
      return;
    }

    // Bullet list item: e.g. "- ..." or "* ..."
    const bulletMatch = line.match(/^[-*]\s+(.*)$/);
    if (bulletMatch) {
      if (listItems && listItems.ordered) flushList(index);
      if (!listItems) listItems = { ordered: false, items: [] };
      listItems.items.push({ text: bulletMatch[1] });
      return;
    }

    flushList(index);

    // Blockquote: "> ..."
    if (line.startsWith(">")) {
      blocks.push(
        <blockquote
          key={`bq-${index}`}
          className="pl-3 border-l-2 border-[var(--accent-primary)] italic text-[var(--text-secondary)]"
        >
          {renderInlineFormatting(line.replace(/^>\s*/, ""))}
        </blockquote>
      );
      return;
    }

    // Regular paragraph
    blocks.push(
      <p key={`p-${index}`}>{renderInlineFormatting(line)}</p>
    );
  });

  flushList(lines.length);

  return (
    <div className="text-xs sm:text-sm leading-relaxed space-y-2.5">
      {blocks}
      {isStreaming && (
        <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-[var(--accent-primary)] animate-pulse rounded-xs" />
      )}
    </div>
  );
}