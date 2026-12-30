"use client";

import { PyCompilerProvider } from "@/components/learn-python/compiler/compiler-provider";
import { PyCompiler, type CompilerDeepLink } from "@/components/learn-python/compiler/py-compiler";
import { LEARN_PYTHON_PATH } from "@/lib/learn-python";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, type ReactNode } from "react";

function CompilerFrame({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div
      id="compiler"
      className="h-[calc(100dvh-2.75rem)] max-h-[calc(100dvh-2.75rem)] overflow-hidden sm:h-[calc(100dvh-2.5rem)] sm:max-h-[calc(100dvh-2.5rem)]"
    >
      {children}
    </div>
  );
}

function OpenPythonCompilerInner() {
  const searchParams = useSearchParams();
  const deepLink = useMemo((): CompilerDeepLink | null => {
    const template = searchParams?.get("template") || undefined;
    const error = searchParams?.get("error") || undefined;
    const fixRaw = searchParams?.get("fix");
    const fix = fixRaw === "broken" || fixRaw === "fixed" ? fixRaw : undefined;
    if (!template && !error) return null;
    return { template, error, fix };
  }, [searchParams]);

  return (
    <PyCompilerProvider userId="open">
      <CompilerFrame>
        <PyCompiler
          surface="open"
          homeHref={LEARN_PYTHON_PATH}
          homeLabel="Learn Python free on Mentr"
          deepLink={deepLink}
        />
      </CompilerFrame>
    </PyCompilerProvider>
  );
}

/** Public compiler. Guests can try it before logging in; their files move to the account on login. */
export function OpenPythonCompiler() {
  return (
    <Suspense
      fallback={
        <PyCompilerProvider userId="open">
          <CompilerFrame>
            <PyCompiler surface="open" homeHref={LEARN_PYTHON_PATH} homeLabel="Learn Python free on Mentr" />
          </CompilerFrame>
        </PyCompilerProvider>
      }
    >
      <OpenPythonCompilerInner />
    </Suspense>
  );
}
