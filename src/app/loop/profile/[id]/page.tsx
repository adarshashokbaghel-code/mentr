import { LoopProfileView } from "@/components/developer-pro/profile/loop-profile-view";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Loop solver profile",
  robots: { index: false, follow: true },
};

export default async function LoopPublicProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LoopProfileView userId={id} />;
}
