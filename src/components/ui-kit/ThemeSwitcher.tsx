import { useState, useRef, useEffect } from "react";
import { ChevronDown, Sun, Moon, BookOpenCheck, Leaf } from "lucide-react";
import { THEMES, useTheme, type AppTheme } from "@/hooks/useTheme";
import { useAuth } from "@/features/auth/AuthContext";
import { cn } from "@/lib/utils";

const THEME_ICONS: Record<AppTheme, React.ReactNode> = {
  light: <Sun className="w-4 h-4 text-amber-500" />,
  vintage: <BookOpenCheck className="w-4 h-4 text-amber-700" />,
  sage: <Leaf className="w-4 h-4 text-emerald-600" />,
  dark: <Moon className="w-4 h-4 text-indigo-400" />,
};

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const { isAuthenticated, syncTheme } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (newTheme: AppTheme) => {
    setTheme(newTheme);
    setOpen(false);
    if (isAuthenticated) {
      syncTheme(newTheme).catch(() => {});
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="neu-button flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer"
        aria-label="Switch Theme"
      >
        {THEME_ICONS[theme]}
        <ChevronDown className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-44 rounded-2xl neu-flat p-1.5 z-50 space-y-1">
          {THEMES.map((t) => {
            const active = theme === t.id;
            return (
              <button
                key={t.id}
                onClick={() => handleSelect(t.id)}
                className={cn(
                  "w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-all",
                  active
                    ? "neu-pressed text-[var(--accent-primary)] font-semibold"
                    : "text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/5"
                )}
              >
                {THEME_ICONS[t.id]}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}