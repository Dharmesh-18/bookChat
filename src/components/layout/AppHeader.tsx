import { ThemeSwitcher } from "@/components/ui-kit";
import { useAuth } from "@/features/auth/AuthContext";
import { ProfileMenu } from "./ProfileMenu";
import { BrandLogo } from "../ui-kit/BrandLogo";

export function AppHeader() {
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0] || "Reader";

  return (
    <header className="sticky top-0 z-30 bg-[var(--bg-base)]/90 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl neu-flat-sm flex items-center justify-center text-[var(--accent-primary)] shrink-0">
            <BrandLogo className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <span className="block text-base font-bold tracking-tight leading-none">
              ChatBook
            </span>
            <span className="block text-xs text-[var(--text-secondary)] mt-1 truncate">
              Hi, {firstName}
            </span>
          </div>
        </div>

        {/* Right: Theme Switcher + Profile Avatar */}
        <div className="flex items-center gap-3 shrink-0">
          <ThemeSwitcher />
          <ProfileMenu />
        </div>
      </div>
    </header>
  );
}