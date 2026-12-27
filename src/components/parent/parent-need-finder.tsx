"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { ParentActionLink } from "@/components/auth/role-guard-link";
import { PostRequirementWizard } from "@/components/requirements/post-requirement-wizard";
import { REQUIREMENT_POSTED_EVENT } from "@/components/requirements/post-requirement-host";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import Link from "next/link";

export function ParentNeedFinder({ className }: { className?: string }) {
  const { user, loading } = useAuth();
  const isTeacher = Boolean(user && user.role !== "parent");

  return (
    <section
      id="post-requirement"
      className={cn(
        "min-w-0 overflow-x-clip border-b border-hairline bg-cream",
        className,
      )}
    >
      <div className="mx-auto w-full min-w-0 max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-coral">For parents</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Post a tuition need. Tutors reply with fees.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Choose the subject, class, and schedule. Tutors email quotes.
              Free to post — no agency fee.
            </p>
          </div>
          <ParentActionLink
            href="/search?tier=regular"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-muted transition hover:text-coral"
          >
            <Search className="h-4 w-4" />
            Search tutors instead
          </ParentActionLink>
        </div>

        <div className="mt-5 min-w-0 rounded-2xl border border-hairline/10 bg-white sm:mt-6">
          {!loading && isTeacher ? (
            <div className="px-4 py-8 text-center sm:px-6 sm:py-10">
              <p className="text-sm font-semibold text-ink">
                Sign in as a parent to post a tuition need
              </p>
              <p className="mt-1 text-sm text-muted">
                Tutors can browse the board and send pitches from there.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <Link
                  href="/board"
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-hairline/10 bg-cream px-4 text-sm font-bold text-ink hover:border-ink/25"
                >
                  Open the board
                </Link>
                <Link
                  href="/parent/signup"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-coral px-4 text-sm font-bold text-white shadow-[0_8px_24px_rgba(26,35,28,0.06)] hover:bg-coral-dark"
                >
                  Parent signup
                </Link>
              </div>
            </div>
          ) : (
            <PostRequirementWizard
              presentation="inline"
              initialSubject=""
              onClose={() => {}}
              onPosted={() =>
                window.dispatchEvent(new Event(REQUIREMENT_POSTED_EVENT))
              }
            />
          )}
        </div>
      </div>
    </section>
  );
}
