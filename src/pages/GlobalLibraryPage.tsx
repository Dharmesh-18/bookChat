import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Search, UploadCloud, ArrowRight } from "lucide-react";
import { NeuButton, NeuCard, NeuInput } from "@/components/ui-kit";
import { BookCard } from "@/components/library/BookCard";
import { STARTER_GLOBAL_BOOKS } from "@/lib/booksData";

export function GlobalLibraryPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return STARTER_GLOBAL_BOOKS;
    return STARTER_GLOBAL_BOOKS.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  return (
    <div className="space-y-8">
      {/* 1. Top Title & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-left">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--accent-primary)]">
            Famous books — chat with them
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Pick a book, then talk directly to the text or its iconic
            characters.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <NeuInput
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search books or authors..."
            className="pl-10"
          />
        </div>
      </div>

      {/* 2. Responsive Books Grid */}
      {filteredBooks.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {filteredBooks.map((book) => (
            <BookCard key={book._id} book={book} />
          ))}
        </div>
      ) : (
        <NeuCard className="p-10 text-center">
          <p className="text-sm font-semibold">No matching books found</p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Try searching another title, or upload your own PDF in My Library.
          </p>
        </NeuCard>
      )}

      {/* 3. Upload Entry Banner CTA */}
      <NeuCard className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl neu-pressed flex items-center justify-center text-[var(--accent-primary)] shrink-0">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold">
              Want to chat with your own book?
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
              Upload a personal PDF and converse with it. Free tier includes 1
              upload per day.
            </p>
          </div>
        </div>

        <NeuButton
          variant="primary"
          onClick={() => navigate("/library")}
          className="shrink-0"
        >
          <span>Go to My Library</span>
          <ArrowRight className="w-4 h-4" />
        </NeuButton>
      </NeuCard>
    </div>
  );
}
