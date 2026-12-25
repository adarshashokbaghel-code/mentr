import { aptitudeBankBySlug } from "@/lib/developer-pro/aptitude-bank";
import { aptitudeSolvePath } from "@/lib/developer-pro/aptitude";
import { notFound, redirect } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = true;

export default async function AptitudeEdutorialPage({ params }: Props) {
  const { slug } = await params;
  const question = aptitudeBankBySlug(slug);
  if (!question) notFound();
  redirect(aptitudeSolvePath(slug));
}
