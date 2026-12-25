"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { MentorPhoto } from "@/components/ui/mentor-photo";
import { DEVELOPER_PRO_PATH } from "@/lib/developer-pro";
import { homeFor } from "@/lib/auth-routes";
import { cn } from "@/lib/utils";
import { LayoutDashboard, LogOut, Home, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

function displayName(user: {
  parentProfile?: { name?: string };
  profile?: { name?: string };
  loopName?: string;
  email: string;
}): string {
  return user.parentProfile?.name || user.profile?.name || user.loopName || user.email;
}

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

/** Role-aware dashboard: parent → /parent/dashboard, tutor → /dashboard (via homeFor when incomplete). */
function dashboardHref(user: Parameters<typeof homeFor>[0]): string {
  if (user.role === "parent") {
    return user.profileCompleted ? "/parent/dashboard" : homeFor(user);
  }
  return user.profileCompleted ? "/dashboard" : homeFor(user);
}

const itemClass =
  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-type transition hover:bg-field";

/** Profile avatar + dropdown for Loop chrome when signed in. */
export function LoopAccountMenu() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) return null;

  const name = displayName(user);
  const photoUrl = user.profileImageUrl || user.profile?.profileImageUrl || null;
  const dash = dashboardHref(user);
  const roleLabel = user.role === "parent" ? "Parent / student" : "Tutor";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex h-[34px] w-[34px] items-center justify-center overflow-hidden rounded-full ring-1 ring-rule transition",
          open ? "ring-cobalt-500" : "hover:ring-type/30",
        )}
      >
        <MentorPhoto
          name={name}
          initials={initialsOf(name)}
          imageUrl={photoUrl}
          size="xs"
          rounded="full"
          className="!h-[34px] !w-[34px]"
          showInitials={false}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] z-[100] w-56 origin-top-right rounded-xl border border-rule bg-loop-card p-1.5 shadow-[0_16px_40px_rgba(23,22,26,0.14)]"
        >
          <div className="rounded-lg bg-field px-3 py-2.5">
            <p className="truncate font-loop text-[13px] font-medium text-type">{name}</p>
            <p className="truncate font-loop text-[11px] text-quiet">
              {roleLabel} · {user.email}
            </p>
          </div>

          <div className="mt-1 space-y-0.5">
            <Link
              href="/loop/profile"
              role="menuitem"
              className={itemClass}
              onClick={() => setOpen(false)}
            >
              <UserRound className="h-4 w-4 text-quiet" />
              Loop profile
            </Link>
            <Link
              href={dash}
              role="menuitem"
              className={itemClass}
              onClick={() => setOpen(false)}
            >
              <LayoutDashboard className="h-4 w-4 text-quiet" />
              Dashboard
            </Link>
            <Link
              href="/"
              role="menuitem"
              className={itemClass}
              onClick={() => setOpen(false)}
            >
              <Home className="h-4 w-4 text-quiet" />
              Back to Mentr
            </Link>
          </div>

          <div className="my-1 border-t border-rule" />

          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-ember-600 transition hover:bg-orange-50"
            onClick={() => {
              setOpen(false);
              void logout().then(() => router.push(DEVELOPER_PRO_PATH));
            }}
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
