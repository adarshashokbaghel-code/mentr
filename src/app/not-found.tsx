import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { cn } from "@/lib/utils";
import { mentrCardHover } from "@/lib/design";
import { ArrowRight, HelpCircle, Home, Mail, Megaphone, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "404 — Page Not Found",
  description: "The page you are looking for does not exist or has been moved.",
  robots: {
    index: false,
    follow: false,
  },
};

const SUGGESTED_LINKS = [
  {
    title: "Find tutors & mentors",
    description: "Browse verified local and online educators. Parents search for free.",
    href: "/search",
    icon: Search,
    tint: "bg-sage-wash",
    iconColor: "text-sage",
  },
  {
    title: "Requirements board",
    description: "Check open student requests posted by parents or post your own need.",
    href: "/board",
    icon: Megaphone,
    tint: "bg-coral-wash",
    iconColor: "text-coral-dark",
  },
  {
    title: "Frequently asked questions",
    description: "Learn how demo bookings, tutor verification, and Free vs Premium work.",
    href: "/faq",
    icon: HelpCircle,
    tint: "bg-butter",
    iconColor: "text-ink",
  },
  {
    title: "Contact support",
    description: "Need help with your account or profile? Reach out to our support team.",
    href: "/contact",
    icon: Mail,
    tint: "bg-lavender",
    iconColor: "text-ink",
  },
];

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="flex min-h-[calc(100vh-4rem)] flex-col justify-center bg-cream px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto w-full max-w-2xl text-center">
          <PageHeader
            className="mx-auto text-center"
            kicker="404 · Page not found"
            title="Lost your way in class?"
            description="We couldn’t find the page you’re looking for. It may have been moved, renamed, or the link was mistyped."
          />

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link href="/">
              <Button size="lg">
                <Home className="h-4 w-4" />
                Back to home
              </Button>
            </Link>
            <Link href="/search">
              <Button variant="secondary" size="lg">
                <Search className="h-4 w-4" />
                Find tutors
              </Button>
            </Link>
          </div>
        </div>

        <Card className="relative mx-auto mt-12 w-full max-w-3xl p-5 sm:p-6">
          <h2 className="text-center text-xs font-semibold uppercase tracking-wider text-muted">
            Or try one of these destinations
          </h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {SUGGESTED_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group flex items-start gap-3.5 rounded-xl border border-hairline bg-cream/70 p-3.5 text-left",
                    mentrCardHover,
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                      item.tint,
                    )}
                  >
                    <Icon className={cn("h-5 w-5", item.iconColor)} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-sm font-semibold text-ink group-hover:text-coral-dark">
                        {item.title}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-coral-dark" />
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                      {item.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </Card>
      </main>
      <Footer />
    </>
  );
}
