"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { LoopStartSheet } from "@/components/developer-pro/auth/loop-start-sheet";
import { SolveWorkspaceSkeleton } from "@/components/developer-pro/solve/solve-workspace-skeleton";
import { recordLoopVisit } from "@/lib/developer-pro/loop-client";
import { DEVELOPER_PRO_PATH } from "@/lib/developer-pro";
import { markLoopJoined } from "@/lib/marketing-client";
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
    return <SolveWorkspaceSkeleton />;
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
