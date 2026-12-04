import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Sparkles, ShieldCheck, Download, Share } from "lucide-react";
import { ThemeSwitcher, NeuButton, NeuCard } from "@/components/ui-kit";
import { ProfileMenu } from "./ProfileMenu";
import { useAuth } from "@/features/auth/AuthContext";
import { usePwaInstall } from "@/hooks/usePwaInstall";
import { cn } from "@/lib/utils";
import { BrandLogo } from "../ui-kit/BrandLogo";

const BASE_NAV_LINKS = [
  { to: "/", label: "Global Library" },
  { to: "/library", label: "My Library" },
  { to: "/chats", label: "My Chats" },
];

export function Navbar() {
  const { user } = useAuth();
  const { canShowInstall, promptInstall } = usePwaInstall();
  const [showIosGuide, setShowIosGuide] = useState(false);

  const isAdmin = user?.role === "admin";

  const navLinks = isAdmin
    ? [...BASE_NAV_LINKS, { to: "/admin", label: "Admin" }]
    : BASE_NAV_LINKS;

  const handleInstallClick = async () => {
    const result = await promptInstall();
    if (result === "ios-guide") {
      setShowIosGuide(true);
    }
  };

  return (
    <>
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

          {/* Right: Install PWA + Quota Pill + Theme Switcher + Profile */}
          <div className="flex items-center gap-2 shrink-0">
            {canShowInstall && (
              <NeuButton
                size="sm"
                variant="primary"
                onClick={handleInstallClick}
                title="Install ChatBook App"
                className="px-2.5 sm:px-3"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="text-[11px] font-semibold">Install</span>
              </NeuButton>
            )}

            <div
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl neu-pressed text-[11px] font-semibold text-emerald-600 dark:text-emerald-400"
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

      {/* iOS Safari Install Guide Modal */}
      {showIosGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
          onClick={() => setShowIosGuide(false)}
        >
          <NeuCard
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm p-6 space-y-4 text-center"
          >
            <h3 className="text-base font-bold">Install ChatBook on iPhone</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Tap the{" "}
              <Share className="w-3.5 h-3.5 inline mx-0.5 text-[var(--accent-primary)]" />{" "}
              <strong>Share</strong> button in Safari&apos;s toolbar, then scroll
              down and tap <strong>&ldquo;Add to Home Screen&rdquo;</strong>.
            </p>
            <NeuButton
              size="sm"
              variant="primary"
              onClick={() => setShowIosGuide(false)}
              className="w-full"
            >
              Got it
            </NeuButton>
          </NeuCard>
        </div>
      )}
    </>
  );
}