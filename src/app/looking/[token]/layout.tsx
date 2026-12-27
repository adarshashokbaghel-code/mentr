import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shared requirement",
  robots: { index: false, follow: false },
};

export default function LookingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
