import React from "react";
import { cn } from "@/lib/utils";

export const NeuInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={cn(
        "w-full rounded-xl px-4 py-2.5 text-sm neu-pressed text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40 transition-all",
        className
      )}
      {...props}
    />
  );
});
NeuInput.displayName = "NeuInput";