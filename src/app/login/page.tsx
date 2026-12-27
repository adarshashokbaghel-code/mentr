import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
import { PageMarketing } from "@/components/marketing/page-marketing";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/json-ld";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { absoluteUrl, SITE_BRAND } from "@/lib/seo";
import { GraduationCap, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Mentr Login — Parent or Tutor",
  description:
    "Mentr login: choose Parent or Tutor. OTP email sign-in for families and faculty. Free Learn Python at /learnpython.",
  keywords: [
    "mentr login",
    "mentr app login",
    "mentr parent login",
    "mentr tutor login",
    "mentr faculty login",
  ],
  alternates: { canonical: "/login" },
  openGraph: {
    title: "Mentr Login — Parent or Tutor",
    description:
      "Sign in as a parent or tutor. Free accounts — no lead fees.",
    url: absoluteUrl("/login"),
    type: "website",
  },
};

export default function LoginChooserPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Login", path: "/login" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Mentr Login",
            description:
              "Choose parent or tutor login for Mentr.",
            url: absoluteUrl("/login"),
            isPartOf: {
              "@type": "WebSite",
              name: SITE_BRAND,
              url: absoluteUrl("/"),
            },
          },
        ]}
      />
      <PageMarketing slug="login" path="/login" />
      <Navbar />
      <main className="min-h-[70vh] bg-cream px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-lg text-center">
          <PageHeader
            className="mx-auto text-center"
            kicker="Mentr login"
            title="Who are you signing in as?"
            description="Parents and tutors use different accounts. Pick one — OTP via email."
          />

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <Link href="/parent">
              <Card hover className="flex flex-col items-center gap-2 px-5 py-6 text-center">
                <Users className="h-8 w-8 text-coral" strokeWidth={2.2} />
                <span className="text-[16px] font-semibold text-ink">Parent</span>
                <span className="text-[12px] font-medium text-muted">
                  Find tutors · Learn enroll
                </span>
              </Card>
            </Link>
            <Link href="/faculty">
              <Card hover className="flex flex-col items-center gap-2 px-5 py-6 text-center">
                <GraduationCap className="h-8 w-8 text-sage" strokeWidth={2.2} />
                <span className="text-[16px] font-semibold text-ink">
                  Tutor / Mentor
                </span>
                <span className="text-[12px] font-medium text-muted">
                  List free · Keep 100%
                </span>
              </Card>
            </Link>
          </div>

          <p className="mt-6 text-[13px] text-muted">
            New here?{" "}
            <Link href="/parent/signup" className="font-bold text-coral hover:underline">
              Parent signup
            </Link>
            {" · "}
            <Link href="/faculty/signup" className="font-bold text-coral hover:underline">
              Tutor signup
            </Link>
            {" · "}
            <Link href="/learnpython" className="font-bold text-coral hover:underline">
              Learn Python
            </Link>
          </p>
          <p className="mt-3 text-[12px] text-muted">
            Full guide:{" "}
            <Link
              href="/blog/how-to-login-mentr"
              className="font-semibold text-ink underline-offset-2 hover:underline"
            >
              How to log in to Mentr
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
