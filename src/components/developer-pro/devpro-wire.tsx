/** Outline that strokes itself, then the card fills in over it. */
export function BlockWire({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <rect x="1.6" y="1.6" width="96.8" height="96.8" rx="3.6" pathLength="1" />
    </svg>
  );
}
