"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { LoopStartSheet } from "@/components/developer-pro/auth/loop-start-sheet";
import { recordLoopVisit } from "@/lib/developer-pro/loop-client";
import { DEVELOPER_PRO_PATH } from "@/lib/developer-pro";
import { markLoopJoined } from "@/lib/marketing-client";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, type ReactNode } from "react";

/**
 * Soft-gate for Loop solve surfaces — guests see the Loop OTP sheet;
 * signed-in parent/faculty continue. Edutorial stays ungated.
 */
export function LoopSolveGate({
  children,
  escapeTo = DEVELOPER_PRO_PATH,
}: {
  children: ReactNode;
  escapeTo?: string;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  const leave = useCallback(() => {
    router.push(escapeTo);
  }, [escapeTo, router]);

  const signedIn = Boolean(user && (user.role === "parent" || user.role === "faculty"));

  useEffect(() => {
    if (!signedIn) return;
    markLoopJoined();
    void recordLoopVisit().catch(() => undefined);
  }, [signedIn]);

  if (loading) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 loop-ground">
        <Loader2 className="h-7 w-7 animate-spin text-cobalt-600" />
        <p className="font-loop-mono text-[12px] uppercase tracking-[0.14em] text-quiet">Opening Loop…</p>
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div className="min-h-dvh loop-ground bg-[radial-gradient(ellipse_at_top,#e8eef8_0%,#f6f5f2_55%)]">
        <LoopStartSheet open onClose={leave} onSignedIn={() => undefined} />
      </div>
    );
  }

  return <>{children}</>;
}
