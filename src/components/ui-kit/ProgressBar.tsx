import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number; // 0 to 100
  label?: string;
  showPercentage?: boolean;
  className?: string;
}

export function ProgressBar({
  value,
  label,
  showPercentage = true,
  className,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div className={cn("w-full space-y-1.5", className)}>
      {(label || showPercentage) && (
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
          <span className="text-[var(--text-secondary)] truncate">{label}</span>
          {showPercentage && (
            <span className="font-bold text-[var(--accent-primary)] tabular-nums shrink-0">
              {clamped}%
            </span>
          )}
        </div>
      )}

      <div className="w-full h-2.5 rounded-full neu-pressed p-0.5 overflow-hidden">
        <div
          className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}