import { Link, NavLink } from "react-router-dom";
import { Sparkles, ShieldCheck } from "lucide-react";
import { ThemeSwitcher } from "@/components/ui-kit";
import { ProfileMenu } from "./ProfileMenu";
import { useAuth } from "@/features/auth/AuthContext";
import { cn } from "@/lib/utils";
import { BrandLogo } from "../ui-kit/BrandLogo";

const BASE_NAV_LINKS = [
  { to: "/", label: "Global Library" },
  { to: "/library", label: "My Library" },
  { to: "/chats", label: "My Chats" },
];

export function Navbar() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const navLinks = isAdmin
    ? [...BASE_NAV_LINKS, { to: "/admin", label: "Admin" }]
    : BASE_NAV_LINKS;

  return (
    <header className="sticky top-0 z-30 bg-[var(--bg-base)]/90 backdrop-blur-md border-b border-[var(--border-subtle)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <BrandLogo className="w-9 h-9 shadow-sm rounded-xl" />
          <span className="text-base font-bold tracking-tight">ChatBook</span>
        </Link>

        {/* Center: Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-2">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) =>
                cn(
                  "px-4 py-2 rounded-xl text-xs font-medium transition-all inline-flex items-center gap-1.5",
                  isActive
                    ? "neu-pressed text-[var(--accent-primary)] font-semibold"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )
              }
            >
              {link.to === "/admin" && <ShieldCheck className="w-3.5 h-3.5" />}
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Right: Quota Pill + Theme Switcher + Profile */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl neu-pressed text-[11px] font-semibold text-emerald-600 dark:text-emerald-400"
            title="Hourly AI chat quota"
          >
            <Sparkles className="w-3 h-3" />
            <span>10/10 left</span>
          </div>

          <ThemeSwitcher />
          <ProfileMenu />
        </div>
      </div>
    </header>
  );
}