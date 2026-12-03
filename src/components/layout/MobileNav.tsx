import { Library, MessageSquare, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

export type NavTab = "library" | "chats" | "upload";

interface MobileNavProps {
  activeTab: NavTab;
  onChange: (tab: NavTab) => void;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof Library }[] = [
  { id: "library", label: "Library", icon: Library },
  { id: "chats", label: "Chats", icon: MessageSquare },
  { id: "upload", label: "Upload", icon: Upload },
];

export function MobileNav({ activeTab, onChange }: MobileNavProps) {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--bg-base)]/95 backdrop-blur-md border-t border-[var(--border-subtle)] px-4 py-2">
      <div className="max-w-md mx-auto grid grid-cols-3 gap-2">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className={cn(
                "flex flex-col items-center justify-center py-2 rounded-xl text-[11px] font-medium transition-all cursor-pointer",
                isActive
                  ? "neu-pressed text-[var(--accent-primary)] font-semibold"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}