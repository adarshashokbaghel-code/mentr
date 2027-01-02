import Link from "next/link";
import type { CompilerDef } from "@/lib/compilers";

/** Visible crawlable intro above full-screen IDE — targets “free python compiler” intent without hiding the tool. */
export function CompilerSeoBar({ def }: { def: CompilerDef }) {
  return (
    <nav
      aria-label="Python compiler"
      className="flex h-8 shrink-0 items-center justify-center border-b border-hairline bg-[#0f1411] px-3 text-center text-[11px] leading-none text-white/75 sm:h-10 sm:px-4 sm:text-[13px]"
    >
      <p className="min-w-0 truncate">
        <span className="font-bold text-white">Free Python compiler</span>
        <span className="text-white/50"> · </span>
        <span className="sm:hidden">Runs in your browser</span>
        <span className="hidden sm:inline">
          Run {def.runtime.version} in your browser — nothing to install, no server run.
        </span>
        <span className="hidden sm:inline">
          {" "}
          <Link href="#templates" className="font-semibold text-[#7eb6ea] underline-offset-2 hover:underline">
            Examples & plots
          </Link>
          {" · "}
          <Link href={`${def.path}/errors`} className="font-semibold text-[#7eb6ea] underline-offset-2 hover:underline">
            Error guides
          </Link>
          {" · "}
          <Link href="#about" className="font-semibold text-[#7eb6ea] underline-offset-2 hover:underline">
            Features & FAQ
          </Link>
        </span>
      </p>
    </nav>
  );
}