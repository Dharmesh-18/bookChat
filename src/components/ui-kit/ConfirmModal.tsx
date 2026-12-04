import { useEffect } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { NeuButton, NeuCard } from "@/components/ui-kit";
import { cn } from "@/lib/utils";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  // Close on Escape key when not actively submitting
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) onCancel();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, isLoading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={() => !isLoading && onCancel()}
    >
      <NeuCard
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md p-6 space-y-5 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "w-10 h-10 rounded-2xl neu-pressed flex items-center justify-center shrink-0",
                variant === "danger"
                  ? "text-red-500"
                  : "text-[var(--accent-primary)]"
              )}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold tracking-tight">{title}</h2>
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            className="p-1.5 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer disabled:opacity-40"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          {description}
        </p>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <NeuButton
            type="button"
            size="sm"
            disabled={isLoading}
            onClick={onCancel}
          >
            {cancelLabel}
          </NeuButton>

          <NeuButton
            type="button"
            size="sm"
            variant={variant === "primary" ? "primary" : "default"}
            disabled={isLoading}
            onClick={onConfirm}
            className={cn(
              variant === "danger" &&
                "bg-red-600 text-red-600 hover:bg-red-700 border-red-600"
            )}
          >
            {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{confirmLabel}</span>
          </NeuButton>
        </div>
      </NeuCard>
    </div>
  );
}