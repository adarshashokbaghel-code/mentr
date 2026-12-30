import { compilerDeepLink, pythonErrorPath, type PythonErrorGuide } from "@/lib/compilers/python-errors";
import { COMPILER_PATHS } from "@/lib/compilers/paths";
import { ArrowRight, ArrowUp, Check, X } from "lucide-react";
import Link from "next/link";

export function PythonErrorGuideArticle({
  guide,
  related,
}: {
  guide: PythonErrorGuide;
  related: PythonErrorGuide[];
}) {
  const brokenHref = compilerDeepLink({ error: guide.slug, fix: "broken" });
  const fixedHref = compilerDeepLink({ error: guide.slug, fix: "fixed" });

  return (
    <article className="mx-auto w-full max-w-[920px] px-4 pb-20 pt-12 sm:px-6">
      <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-coral">Python error guide</p>
      <h1 className="mt-2 text-[30px] font-extrabold leading-[1.12] tracking-tight sm:text-[40px]">{guide.title}</h1>
      <p className="mt-4 text-[17px] leading-relaxed text-muted">{guide.summary}</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={fixedHref}
          className="inline-flex items-center gap-2 bg-[#3d84c6] px-5 py-3 text-[15px] font-bold text-white transition hover:bg-[#2f6fad]"
        >
          Open fixed example <ArrowUp className="h-4 w-4" />
        </a>
        <a
          href={brokenHref}
          className="inline-flex items-center gap-2 border border-ink px-5 py-3 text-[15px] font-bold transition hover:bg-white"
        >
          See the broken version
        </a>
      </div>

      <section className="mt-12 border-t border-hairline pt-10">
        <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-coral">Why it happens</p>
        <h2 className="mt-1.5 text-[24px] font-extrabold leading-tight tracking-tight sm:text-[28px]">Common causes of {guide.name}</h2>
        <ul className="mt-4 space-y-2 text-[16px] leading-[1.75] text-ink/85">
          {guide.causes.map((c) => (
            <li key={c} className="flex gap-2.5">
              <X className="mt-1.5 h-4 w-4 shrink-0 text-[#c2410c]" />
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 border-t border-hairline pt-10">
        <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-coral">How to fix it</p>
        <h2 className="mt-1.5 text-[24px] font-extrabold leading-tight tracking-tight sm:text-[28px]">What to change in your code</h2>
        <ul className="mt-4 space-y-2 text-[16px] leading-[1.75] text-ink/85">
          {guide.fixes.map((f) => (
            <li key={f} className="flex gap-2.5">
              <Check className="mt-1.5 h-4 w-4 shrink-0 text-[#3d84c6]" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 border-t border-hairline pt-10">
        <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-coral">Try it</p>
        <h2 className="mt-1.5 text-[24px] font-extrabold leading-tight tracking-tight sm:text-[28px]">Broken vs fixed — run both online</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <pre className="overflow-x-auto border border-hairline bg-white p-4 font-mono text-[13px] leading-relaxed text-ink">
            <p className="mb-2 font-sans text-[12px] font-bold uppercase tracking-wide text-[#c2410c]">{guide.broken.label}</p>
            <code>{guide.broken.code}</code>
          </pre>
          <pre className="overflow-x-auto border border-hairline bg-white p-4 font-mono text-[13px] leading-relaxed text-ink">
            <p className="mb-2 font-sans text-[12px] font-bold uppercase tracking-wide text-[#2f9e6e]">{guide.fixed.label}</p>
            <code>{guide.fixed.code}</code>
          </pre>
        </div>
        <p className="mt-4 text-[15px] leading-relaxed text-muted">
          Open either version in the free Python compiler — it runs in your browser with nothing to install.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href={brokenHref} className="inline-flex items-center gap-2 border border-ink px-4 py-2.5 text-[14px] font-bold transition hover:bg-white">
            Run broken
          </a>
          <a href={fixedHref} className="inline-flex items-center gap-2 bg-ink px-4 py-2.5 text-[14px] font-bold text-white transition hover:bg-black">
            Run fixed <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-12 border-t border-hairline pt-10">
          <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-coral">Related</p>
          <h2 className="mt-1.5 text-[24px] font-extrabold leading-tight tracking-tight sm:text-[28px]">More Python error guides</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {related.map((g) => (
              <li key={g.slug}>
                <Link href={pythonErrorPath(g.slug)} className="block h-full border border-hairline bg-white px-5 py-4 transition hover:border-ink">
                  <p className="text-[15.5px] font-bold leading-snug">{g.name}</p>
                  <p className="mt-1 line-clamp-2 text-[13.5px] leading-snug text-muted">{g.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-12 border border-[#2a3848] bg-[#15202c] px-6 py-7 text-white sm:px-8">
        <h2 className="text-[22px] font-extrabold leading-tight sm:text-[26px]">Practise in the free Python compiler</h2>
        <p className="mt-2 text-[15.5px] leading-relaxed text-white/70">
          Write, run, and share Python 3.14 in your browser — folders, input(), and Visualize included.
        </p>
        <Link
          href={COMPILER_PATHS.python}
          className="mt-5 inline-flex items-center gap-2 bg-[#3d84c6] px-5 py-3 text-[15px] font-bold text-white transition hover:bg-[#2f6fad]"
        >
          Open the compiler <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </article>
  );
}
