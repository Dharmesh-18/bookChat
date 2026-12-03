import React from "react";
import { cn } from "@/lib/utils";

interface NeuButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "primary" | "ghost";
  size?: "sm" | "md" | "lg" | "icon";
}

export function NeuButton({
  className,
  variant = "default",
  size = "md",
  children,
  ...props
}: NeuButtonProps) {
  const sizeClass = {
    sm: "px-3 py-1.5 text-xs rounded-xl",
    md: "px-4 py-2.5 text-sm rounded-xl",
    lg: "px-6 py-3 text-base rounded-2xl",
    icon: "p-2.5 rounded-xl",
  }[size];

  const variantClass =
    variant === "primary"
      ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)] shadow-md hover:opacity-95 active:scale-[0.98]"
      : variant === "ghost"
      ? "hover:bg-black/5 dark:hover:bg-white/5"
      : "neu-button text-[var(--text-primary)]";

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all",
        sizeClass,
        variantClass,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}