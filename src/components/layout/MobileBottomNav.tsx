import { NavLink } from "react-router-dom";
import { Globe, FolderHeart, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

const MOBILE_TABS = [
  { to: "/", label: "Global", icon: Globe },
  { to: "/library", label: "Mine", icon: FolderHeart },
  { to: "/chats", label: "Chats", icon: MessageSquare },
];

export function MobileBottomNav() {
  return (
<nav className="md:hidden fixed bottom-0 left-0 right-0 w-full z-50 bg-[var(--bg-base)]/95 backdrop-blur-md border-t border-[var(--border-subtle)] px-3 py-2">      <div className="max-w-md mx-auto grid grid-cols-3 gap-2">
        {MOBILE_TABS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center justify-center py-2 rounded-xl text-[11px] font-medium transition-all",
                isActive
                  ? "neu-pressed text-[var(--accent-primary)] font-semibold"
                  : "text-[var(--text-secondary)]"
              )
            }
          >
            <Icon className="w-4 h-4 mb-0.5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}