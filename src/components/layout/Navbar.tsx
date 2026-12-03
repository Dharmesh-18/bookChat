import { Link, NavLink } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { ThemeSwitcher } from "@/components/ui-kit";
import { ProfileMenu } from "./ProfileMenu";
import { cn } from "@/lib/utils";
import { BrandLogo } from "../ui-kit/BrandLogo";

const NAV_LINKS = [
  { to: "/", label: "Global Library" },
  { to: "/library", label: "My Library" },
  { to: "/chats", label: "My Chats" },
];

export function Navbar() {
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
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) =>
                cn(
                  "px-4 py-2 rounded-xl text-xs font-medium transition-all",
                  isActive
                    ? "neu-pressed text-[var(--accent-primary)] font-semibold"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                )
              }
            >
              {link.label}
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
