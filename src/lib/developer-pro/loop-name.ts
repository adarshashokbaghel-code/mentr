import type { AuthUser } from "@/lib/api";

export function loopAccountName(user: AuthUser | null | undefined) {
  return (
    user?.profile?.name?.trim() ||
    user?.parentProfile?.name?.trim() ||
    user?.loopName?.trim() ||
    ""
  );
}

export function loopNeedsName(user: AuthUser | null | undefined) {
  return Boolean(user) && !loopAccountName(user);
}
