import { DeveloperProShell } from "@/components/developer-pro/developer-pro-shell";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/json-ld";
import { getBlogPost } from "@/lib/blog-posts";
import {
  DEVELOPER_PRO_BLOG_PATH,
  DEVELOPER_PRO_PATH,
  DEVPRO_BLOG_SLUGS,
} from "@/lib/developer-pro";
import { hubOpenGraph } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";

const TITLE = "Loop guides — company OA practice, DSA & Python | Loop by Mentr";
const DESCRIPTION =
  "Guides for Loop by Mentr: what Loop is, free company OA practice, DSA packs, edutorials, and the free Python compiler.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: DEVELOPER_PRO_BLOG_PATH },
  openGraph: hubOpenGraph(TITLE, DESCRIPTION, DEVELOPER_PRO_BLOG_PATH),
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
};

export default function DeveloperProBlogPage() {
  const posts = DEVPRO_BLOG_SLUGS.map((s) => getBlogPost(s)).filter((p) => p !== undefined);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Loop by Mentr", path: DEVELOPER_PRO_PATH },
          { name: "Guides", path: DEVELOPER_PRO_BLOG_PATH },
        ])}
      />
      <main id="main-content">
        <DeveloperProShell
          kicker="Documentation"
          title="Guides for company OA season"
          intro="What Loop is, how free company OA practice works, and the Python compiler guides that sit next to it."
        >
          <ul className="divide-y divide-rule overflow-hidden rounded-xl border border-rule bg-loop-card">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link href={`/blog/${post.slug}`} className="block px-5 py-4 transition hover:bg-field">
                  <p className="text-[16px] font-medium leading-snug">{post.title}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-quiet">{post.description}</p>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-[13px] text-faint">
            More articles live on the{" "}
            <Link href="/blog/category/for-students" className="text-cobalt-500 hover:underline">
              student blog
            </Link>
            .
          </p>
        </DeveloperProShell>
      </main>
    </>
  );
}