import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create a parent account — find tutors free",
  description:
    "Sign up on Mentr to find verified home and online tutors. Parents search, post, and book demos free. Contact is shared after the tutor accepts.",
  alternates: { canonical: "/parent/signup" },
  robots: { index: false, follow: true },
};

export default function ParentSignupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
