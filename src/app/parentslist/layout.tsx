import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Parent list",
  robots: { index: false, follow: false },
};

export default function ParentsListLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
