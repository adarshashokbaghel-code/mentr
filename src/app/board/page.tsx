"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { BoardParentBlocked } from "@/components/auth/role-blocked-page";
import { PremiumCheckoutDialog } from "@/components/dashboard/premium-checkout-dialog";
import { PremiumUpgradePopup } from "@/components/dashboard/premium-upgrade-popup";
import { Navbar } from "@/components/landing/navbar";
import { RequirementsFeed } from "@/components/requirements/tutor-board";
import { Skeleton } from "@/components/ui/skeleton";
import { Megaphone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function BoardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [premiumUpgradeOpen, setPremiumUpgradeOpen] = useState(false);
  const premiumUpgradeDismissed = useRef(false);
  const [upgradeCheckoutOpen, setUpgradeCheckoutOpen] = useState(false);
  const [feedKey, setFeedKey] = useState(0);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/faculty");
      return;
    }
    if (user.role !== "parent" && !user.profileCompleted) {
      router.replace("/profiling");
      return;
    }
    if (user.role === "parent") return;

    const premiumExp = user.mentrPremium?.expiresAt;
    const isPremium = premiumExp
      ? user.mentrPremium?.type === "premium" &&
        new Date(premiumExp).getTime() > Date.now()
      : user.premiumMentorStatus === "verified" &&
        user.mentrPremium?.type !== "premium";

    if (!isPremium && !premiumUpgradeDismissed.current) {
      const timer = window.setTimeout(() => setPremiumUpgradeOpen(true), 700);
      return () => window.clearTimeout(timer);
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen pb-20">
          <div className="mx-auto w-full max-w-[1400px] px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
            <Skeleton className="h-20 max-w-xl rounded-2xl bg-white" />
            <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
              <Skeleton className="h-[520px] rounded-2xl bg-white" />
              <Skeleton className="hidden h-72 rounded-2xl bg-white xl:block" />
            </div>
          </div>
        </main>
      </>
    );
  }

  if (!user) return null;

  if (user.role === "parent") {
    return <BoardParentBlocked />;
  }

  const name = user.profile?.name || "there";
  const firstName = name.split(" ")[0];

  return (
    <>
      <Navbar />
      {premiumUpgradeOpen && !upgradeCheckoutOpen ? (
        <PremiumUpgradePopup
          variant="board"
          onClose={() => {
            premiumUpgradeDismissed.current = true;
            setPremiumUpgradeOpen(false);
          }}
          onUpgrade={() => {
            premiumUpgradeDismissed.current = true;
            setPremiumUpgradeOpen(false);
            setUpgradeCheckoutOpen(true);
          }}
        />
      ) : null}
      <main className="min-h-screen pb-20">
        <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <header className="mb-5 sm:mb-6">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-coral-wash px-2.5 py-1 text-[11px] font-bold tracking-wide text-coral-dark uppercase">
              <Megaphone className="h-3.5 w-3.5" />
              Requirements board
            </p>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
              {firstName !== "there" ? `Hi ${firstName}, ` : ""}parents are looking for tutors
            </h1>
           
          </header>

          <RequirementsFeed key={feedKey} />
        </div>
      </main>
      <PremiumCheckoutDialog
        open={upgradeCheckoutOpen}
        intent="board"
        source="board_upgrade_popup"
        onOpenChange={setUpgradeCheckoutOpen}
        onSuccess={() => {
          setUpgradeCheckoutOpen(false);
          setFeedKey((key) => key + 1);
        }}
      />
    </>
  );
}
