import { DeveloperProShell } from "@/components/developer-pro/developer-pro-shell";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/json-ld";
import { getBlogPost } from "@/lib/blog-posts";
import {
  DEVELOPER_PRO,
  DEVELOPER_PRO_BLOG_PATH,
  DEVELOPER_PRO_PATH,
  DEVPRO_BLOG_SLUGS,
} from "@/lib/developer-pro";
import { hubOpenGraph } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";

const TITLE = "Developer Pro guides — compiler, OAs & placement | Mentr";
const DESCRIPTION =
  "Curated guides for students and developers: free Python compiler, sharing code, campus prep, and running Python in the browser.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: DEVELOPER_PRO_BLOG_PATH },
  openGraph: hubOpenGraph(TITLE, DESCRIPTION, DEVELOPER_PRO_BLOG_PATH),
  robots: { index: true, follow: true },
};

export default function DeveloperProBlogPage() {
  const posts = DEVPRO_BLOG_SLUGS.map((s) => getBlogPost(s)).filter((p) => p !== undefined);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: DEVELOPER_PRO.name, path: DEVELOPER_PRO_PATH },
          { name: "Guides", path: DEVELOPER_PRO_BLOG_PATH },
        ])}
      />
      <main id="main-content">
        <DeveloperProShell
          kicker="Documentation"
          title="Guides for placement season"
          intro="Long-form articles maintained by Mentr — linked from the free compiler and the upcoming Placement Lab."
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