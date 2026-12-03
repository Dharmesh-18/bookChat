import React from "react";
import { cn } from "@/lib/utils";

interface NeuCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "flat" | "pressed" | "subtle";
}

export function NeuCard({
  className,
  variant = "flat",
  children,
  ...props
}: NeuCardProps) {
  const variantClass = {
    flat: "neu-flat",
    pressed: "neu-pressed",
    subtle: "neu-flat-sm",
  }[variant];

  return (
    <div
      className={cn("rounded-2xl p-5 transition-all", variantClass, className)}
      {...props}
    >
      {children}
    </div>
  );
}