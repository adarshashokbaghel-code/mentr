import { cn } from "@/lib/utils";

export default function FigmaLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 62 93" fill="none" className={cn(className)} aria-hidden>
      <path d="M31 46.5a15.5 15.5 0 1 1 31 0 15.5 15.5 0 0 1-31 0Z" fill="#1ABCFE" />
      <path d="M0 77.5A15.5 15.5 0 0 1 15.5 62H31v15.5A15.5 15.5 0 1 1 0 77.5Z" fill="#0ACF83" />
      <path d="M31 0v31H15.5A15.5 15.5 0 0 1 31 0Z" fill="#FF7262" />
      <path d="M31 0a15.5 15.5 0 0 1 0 31H15.5A15.5 15.5 0 0 1 31 0Z" fill="#F24E1E" />
      <path d="M31 31a15.5 15.5 0 0 1 0 31H15.5A15.5 15.5 0 0 1 31 31Z" fill="#A259FF" />
    </svg>
  );
}
