import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Register as a tutor — list free on Mentr",
  description:
    "Create a tutor profile, go live free, and pitch 2 parent posts a day. Premium is ₹199/month when you want to see who asked and reply. Keep 100% of your fees. No coins.",
  alternates: { canonical: "/faculty/signup" },
  robots: { index: false, follow: true },
};

export default function FacultySignupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
