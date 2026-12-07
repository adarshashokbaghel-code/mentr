import { cn } from "@/lib/utils";

export default function Shadcn({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={cn(className)} aria-hidden>
      <path
        d="M8 8l8 16M24 8l-8 16"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
