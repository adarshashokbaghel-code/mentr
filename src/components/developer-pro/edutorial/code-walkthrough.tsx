import type { EditorialCodeLine, EditorialLang } from "@/lib/developer-pro/editorials";
import { cn } from "@/lib/utils";

export function CodeWalkthrough({
  lines,
  filename,
  lang,
  onLangChange,
}: {
  lines: EditorialCodeLine[];
  filename: string;
  lang: EditorialLang;
  onLangChange: (lang: EditorialLang) => void;
}) {
  const notes = lines
    .map((line, i) => (line.note ? { i, note: line.note } : null))
    .filter((n): n is { i: number; note: string } => Boolean(n));

  return (
    <div data-lenis-prevent className="overflow-hidden border border-rule bg-[#1e1d1b]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="truncate font-loop-mono text-[12px] tracking-[0.04em] text-white/55">
            {filename}
          </span>
          <span className="hidden font-loop-mono text-[10px] uppercase tracking-[1.1px] text-white/35 sm:inline">
            Walkthrough
          </span>
        </div>

        <div className="inline-flex border border-white/15">
          {(
            [
              { id: "python" as const, label: "Python" },
              { id: "javascript" as const, label: "JS" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onLangChange(opt.id)}
              className={cn(
                "px-3 py-1.5 font-loop-mono text-[11px] uppercase tracking-[0.08em] transition",
                lang === opt.id
                  ? "bg-[#0076ff] text-white"
                  : "bg-transparent text-white/45 hover:text-white",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid min-[1000px]:grid-cols-[minmax(0,1.35fr)_minmax(240px,0.65fr)]">
        <ol
          data-lenis-prevent
          className="max-h-[min(42svh,360px)] touch-pan-x overflow-auto overscroll-contain border-b border-white/10 min-[1000px]:max-h-[min(64vh,680px)] min-[1000px]:border-b-0 min-[1000px]:border-r min-[1000px]:border-white/10"
        >
          {lines.map((line, i) => (
            <li
              key={`${filename}-${i}-${line.code}`}
              id={`${filename}-L${i + 1}`}
              className="grid grid-cols-[2.75rem_minmax(0,1fr)] transition-colors hover:bg-[#0076ff]/[0.08]"
            >
              <span className="select-none py-1.5 pr-2 text-right font-loop-mono text-[11px] tabular-nums text-white/25">
                {i + 1}
              </span>
              <pre className="overflow-x-auto py-1.5 pr-4 font-loop-mono text-[12.5px] leading-6 text-[#f3f1ec] whitespace-pre">
                {line.code || " "}
              </pre>
            </li>
          ))}
        </ol>

        <div
          data-lenis-prevent
          className="max-h-[min(42svh,360px)] overflow-y-auto overscroll-contain bg-[#141311] min-[1000px]:max-h-[min(64vh,680px)]"
        >
          <p className="sticky top-0 z-[1] border-b border-white/[0.06] bg-[#141311]/95 px-4 py-2.5 font-loop-mono text-[10px] uppercase tracking-[1.1px] text-white/35">
            Notes · {notes.length}
          </p>
          {notes.length === 0 ? (
            <p className="px-4 py-4 font-loop text-[13px] text-white/35">No line notes.</p>
          ) : (
            <ol>
              {notes.map(({ i, note }) => (
                <li key={`${filename}-note-${i}`} className="border-b border-white/[0.05] px-4 py-3.5 last:border-b-0">
                  <a
                    href={`#${filename}-L${i + 1}`}
                    className="font-loop-mono text-[10px] uppercase tracking-[1.1px] text-[#0076ff] hover:underline"
                  >
                    Line {i + 1}
                  </a>
                  <p className="mt-2 font-loop text-[13px] leading-5 text-white/65">{note}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
