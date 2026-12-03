import { useState, useRef, useEffect } from "react";
import { LogOut } from "lucide-react";
import { useAuth } from "@/features/auth/AuthContext";

export function ProfileMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!user) return null;

  const initial = user.name?.trim()?.[0]?.toUpperCase() || "U";
  const showImage = Boolean(user.avatarUrl) && !imgError;

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="w-10 h-10 rounded-2xl neu-button flex items-center justify-center overflow-hidden cursor-pointer focus:outline-none"
        aria-label="Account menu"
      >
        {showImage ? (
          <img
            src={user.avatarUrl}
            alt={user.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-sm font-bold text-[var(--accent-primary)]">
            {initial}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2.5 w-60 rounded-2xl neu-flat p-3 z-50 space-y-3">
          <div className="px-2 py-1 border-b border-[var(--border-subtle)]">
            <p className="text-sm font-semibold truncate">{user.name}</p>
            <p className="text-xs text-[var(--text-secondary)] truncate">
              {user.email}
            </p>
          </div>

          <button
            onClick={() => {
              setOpen(false);
              logout();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );
}