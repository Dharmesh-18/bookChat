import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={cn("w-9 h-9 shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="chatbook-logo-grad"
          x1="0"
          y1="0"
          x2="64"
          y2="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#4338CA" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#chatbook-logo-grad)" />
      <path
        d="M32 23C28.5 20.5 23 19.5 17 20.5V41.5C23 40.5 28.5 41.5 32 44C35.5 41.5 41 40.5 47 41.5V20.5C41 19.5 35.5 20.5 32 23Z"
        fill="white"
        fillOpacity="0.18"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32 23V44"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M26 43L22 49L31 44" fill="white" />
    </svg>
  );
}