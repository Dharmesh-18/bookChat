import { NavLink } from "react-router-dom";
import { Globe, FolderHeart, MessageSquare, ShieldCheck } from "lucide-react";
import { useAuth } from "@/features/auth/AuthContext";
import { cn } from "@/lib/utils";

const BASE_MOBILE_TABS = [
  { to: "/", label: "Global", icon: Globe },
  { to: "/library", label: "Mine", icon: FolderHeart },
  { to: "/chats", label: "Chats", icon: MessageSquare },
];

export function MobileBottomNav() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const tabs = isAdmin
    ? [...BASE_MOBILE_TABS, { to: "/admin", label: "Admin", icon: ShieldCheck }]
    : BASE_MOBILE_TABS;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 w-full z-50 bg-[var(--bg-base)]/95 backdrop-blur-md border-t border-[var(--border-subtle)] px-3 py-2">
      <div
        className={cn(
          "max-w-md mx-auto grid gap-2",
          isAdmin ? "grid-cols-4" : "grid-cols-3"
        )}
      >
        {tabs.map(({ to, label, icon: Icon }) => (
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