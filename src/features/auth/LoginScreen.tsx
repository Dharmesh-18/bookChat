import { Sparkles, ShieldCheck } from "lucide-react";
import { NeuCard, ThemeSwitcher } from "@/components/ui-kit";
import { GoogleSignInButton } from "./GoogleSignInButton";
import { BrandLogo } from "@/components/ui-kit/BrandLogo";

export function LoginScreen() {
  return (
    <div className="min-h-screen flex flex-col justify-between p-5 max-w-md mx-auto">
      {/* Top Right Theme Switcher */}
      <div className="flex justify-end pt-2">
        <ThemeSwitcher />
      </div>

      {/* Centered Neumorphic Auth Card */}
      <NeuCard className="p-8 space-y-6 text-center my-auto">
        <div className="w-14 h-14 rounded-2xl neu-flat mx-auto flex items-center justify-center text-[var(--accent-primary)]">
          <BrandLogo className="w-7 h-7" />
        </div>

        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight">ChatBook</h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Converse with timeless books & their iconic characters
          </p>
        </div>

        <div className="space-y-2.5 text-left py-2">
          <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
            <Sparkles className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
            <span>Talk directly with Krishna, Arjuna & literary icons</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
            <ShieldCheck className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
            <span>Upload your own PDFs with grounded page citations</span>
          </div>
        </div>

        <div className="pt-2">
          <GoogleSignInButton />
        </div>
      </NeuCard>

      {/* Subtle Footer */}
      <footer className="text-center text-[11px] text-[var(--text-secondary)] pb-2">
        Free Tier: 10 hourly AI chats • 1 PDF upload/day
      </footer>
    </div>
  );
}