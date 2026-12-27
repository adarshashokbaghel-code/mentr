import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Find Tutors & Mentors — Browse Free",
  description:
    "Browse verified Maths, Physics, English and Coding tutors nearby or online without signing in. Parents search free. Filter by subject and area.",
  alternates: { canonical: "/search" },
  openGraph: {
    title: "Find Tutors & Mentors — Browse Free",
    description:
      "Browse verified tutors nearby or online. Parents search free on Mentr.",
    url: "/search",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Find Tutors & Mentors — Browse Free",
    description:
      "Browse verified tutors nearby or online. Parents search free on Mentr.",
  },
  robots: { index: true, follow: true },
};

export default function SearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
