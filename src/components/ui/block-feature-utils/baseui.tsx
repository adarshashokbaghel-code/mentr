import { cn } from "@/lib/utils";

/** Minimal Base UI mark used by the Feature bento. */
export default function BaseUi({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={cn(className)} aria-hidden>
      <rect x="4" y="4" width="10" height="10" rx="2" fill="currentColor" opacity="0.9" />
      <rect x="18" y="4" width="10" height="10" rx="2" fill="currentColor" opacity="0.45" />
      <rect x="4" y="18" width="10" height="10" rx="2" fill="currentColor" opacity="0.45" />
      <rect x="18" y="18" width="10" height="10" rx="2" fill="currentColor" opacity="0.9" />
    </svg>
  );
}
