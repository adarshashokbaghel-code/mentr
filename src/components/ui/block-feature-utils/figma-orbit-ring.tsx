import { cn } from "@/lib/utils";

export default function FigmaOrbitRing({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 229 109" fill="none" className={cn(className)} aria-hidden>
      <ellipse
        cx="114.5"
        cy="54.5"
        rx="110"
        ry="48"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="1.5"
        strokeDasharray="4 6"
      />
      <ellipse
        cx="114.5"
        cy="54.5"
        rx="78"
        ry="34"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />
    </svg>
  );
}
