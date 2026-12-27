"use client";

import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { ArrowRight, Home, Mail, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  unstable_retry?: () => void;
}) {
  useEffect(() => {
    console.error("Application error boundary caught:", error);
  }, [error]);

  const handleRetry = () => {
    if (typeof unstable_retry === "function") {
      unstable_retry();
    } else {
      reset();
    }
  };

  return (
    <>
      <Navbar />
      <main className="flex min-h-[calc(100vh-4rem)] flex-col justify-center bg-cream px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto w-full max-w-xl text-center">
          <PageHeader
            className="mx-auto text-center"
            kicker="Temporary error"
            title="Something didn’t go as planned"
            description="We ran into an unexpected hitch while loading this page. You can try refreshing or returning to the home page."
          />

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button onClick={handleRetry} size="lg">
              <RotateCcw className="h-4 w-4" />
              Try again
            </Button>
            <Link href="/">
              <Button variant="secondary" size="lg">
                <Home className="h-4 w-4" />
                Back to home
              </Button>
            </Link>
          </div>

          {error.digest && (
            <p className="mt-6 font-mono text-xs text-muted/80">
              Error reference: <span className="font-semibold text-ink">{error.digest}</span>
            </p>
          )}
        </div>

        <Card className="mx-auto mt-12 w-full max-w-lg p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-lavender text-ink">
              <Mail className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-ink">Need help or seeing this repeatedly?</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                If this issue continues, please reach out to our team with the steps you took so we can resolve it quickly.
              </p>
              <Link
                href="/contact"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-coral-dark hover:underline"
              >
                Contact support
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </Card>
      </main>
      <Footer />
    </>
  );
}
