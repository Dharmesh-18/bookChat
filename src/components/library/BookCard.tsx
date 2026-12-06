import { useNavigate } from "react-router-dom";
import { Users } from "lucide-react";
import { type BookItem } from "@/lib/booksData";
import { cn } from "@/lib/utils";
import { BrandLogo } from "../ui-kit/BrandLogo";

interface BookCardProps {
  book: BookItem;
}

export function BookCard({ book }: BookCardProps) {
  const navigate = useNavigate();
  const characterCount = book.personas.filter((p) => p.id !== "default").length;

  return (
    <div
      onClick={() => navigate(`/book/${book._id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && navigate(`/book/${book._id}`)}
      className="group rounded-2xl neu-flat p-3.5 flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-1 active:scale-[0.99]"
    >
      {/* Book Cover Container */}
      <div
        className={cn(
          "aspect-[3/4] w-full rounded-xl neu-pressed bg-gradient-to-br flex flex-col items-center justify-center p-4 text-center relative overflow-hidden",
          book.coverGradient
        )}
      >
        <span className="text-4xl sm:text-5xl mb-3 transition-transform duration-200 group-hover:scale-110">
          {book.coverImageUrl ? (
            <img
              src={book.coverImageUrl}
              alt={book.title}
              className="w-full h-full object-cover"
            />
          ) : (
            book.coverEmoji
          )}
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] line-clamp-1">
          {book.author}
        </span>
      </div>

      {/* Book Title & Persona Count */}
      <div className="pt-3.5 px-1 flex-1 flex flex-col justify-between space-y-2">
        <h3 className="text-sm font-bold leading-snug line-clamp-2 group-hover:text-[var(--accent-primary)] transition-colors">
          {book.title}
        </h3>

        <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
          {characterCount > 0 ? (
            <>
              <Users className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
              <span>{book.personas.length} personas</span>
            </>
          ) : (
            <>
              <BrandLogo className="w-3.5 h-3.5 shrink-0" />
              <span>The Book only</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}