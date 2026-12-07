import { TrackedLink } from "@/components/marketing/tracked-link";
import { Button } from "@/components/ui/button";
import type { BlogPost } from "@/lib/blog-posts";
import { compilerForHref } from "@/lib/compilers";
import {
  marketplaceLinksForPost,
  showMarketplaceCta,
} from "@/lib/blog-marketplace-cta";

export function MarketplaceArticleCta({ post }: { post: BlogPost }) {
  const isSnapGrade =
    post.ctaHref.startsWith("/snapandgrade") ||
    post.slug.includes("snap-and-grade") ||
    post.slug.includes("cbse-marking") ||
    post.slug.includes("ncert-answers-from-a-photo") ||
    post.slug.includes("lose-marks-on-steps");

  if (isSnapGrade) {
    return (
      <aside className="mt-10 rounded-xl border-2 border-coral/30 bg-coral/5 p-5 sm:p-6">
        <p className="text-sm font-bold uppercase tracking-wide text-coral">
          Snap &amp; Grade
        </p>
        <h2 className="mt-2 text-lg font-bold text-ink sm:text-xl">
          Photograph your notebook. See CBSE step marks.
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted sm:text-[15px]">
          Class 9–12 Maths, Science, and Physics. 100 free credits once. Then
          from ₹1. Not ChatGPT — the marking key is already on the question.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <TrackedLink
            href={post.ctaHref || "/snapandgrade/grade"}
            slug={post.slug}
            kind="blog"
            content="snap-grade-cta"
          >
            <Button size="sm">{post.cta || "Try Snap & Grade"}</Button>
          </TrackedLink>
          <TrackedLink
            href="/snapandgrade"
            slug={post.slug}
            kind="blog"
            content="snap-grade-hub"
          >
            <Button size="sm" variant="secondary">
              What it is
            </Button>
          </TrackedLink>
          <TrackedLink
            href="/blog/what-is-snap-and-grade"
            slug={post.slug}
            kind="blog"
            content="snap-grade-guide"
          >
            <Button size="sm" variant="secondary">
              Full guide
            </Button>
          </TrackedLink>
        </div>
      </aside>
    );
  }

  const compiler = compilerForHref(post.ctaHref);
  if (compiler) {
    return (
      <aside className="mt-10 rounded-xl border-2 border-sage/40 bg-sage-wash p-5 sm:p-6">
        <p className="text-sm font-bold uppercase tracking-wide text-sage">{compiler.name}</p>
        <h2 className="mt-2 text-lg font-bold text-ink sm:text-xl">
          Run {compiler.language} {compiler.runtime.version} free in your browser
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted sm:text-[15px]">
          No sign-up, nothing to install, works on your phone. Your code runs on your own device.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <TrackedLink href={compiler.path} slug={post.slug} kind="blog" content="compiler-open">
            <Button size="sm">{post.cta || "Open the compiler"}</Button>
          </TrackedLink>
          <TrackedLink href={compiler.howItWorksPath} slug={post.slug} kind="blog" content="compiler-how-it-works">
            <Button size="sm" variant="secondary">
              How we built it
            </Button>
          </TrackedLink>
          {compiler.landing.learnCta && (
            <TrackedLink href={compiler.landing.learnCta.href} slug={post.slug} kind="blog" content="compiler-learn">
              <Button size="sm" variant="secondary">
                Learn {compiler.language} free
              </Button>
            </TrackedLink>
          )}
        </div>
      </aside>
    );
  }

  if (!showMarketplaceCta(post)) return null;

  const links = marketplaceLinksForPost(post);
  const primary = links.find((l) => l.href.includes("/parent/signup"));
  const secondary = links.filter((l) => l !== primary).slice(0, 3);

  return (
    <aside className="mt-10 rounded-xl border-2 border-coral/30 bg-coral/5 p-5 sm:p-6">
      <p className="text-sm font-bold uppercase tracking-wide text-coral">
        Need a tutor?
      </p>
      <h2 className="mt-2 text-lg font-bold text-ink sm:text-xl">
        Turn this guide into action on Mentr
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted sm:text-[15px]">
        Can&apos;t find exactly what you need? Post your requirement and let verified
        tutors come to you — free for parents. Or browse profiles and connect
        directly.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {primary && (
          <TrackedLink
            href={primary.href}
            slug={post.slug}
            kind="blog"
            content="marketplace-signup"
          >
            <Button size="sm">{primary.label}</Button>
          </TrackedLink>
        )}
        {secondary.map((link) => (
          <TrackedLink
            key={link.href}
            href={link.href}
            slug={post.slug}
            kind="blog"
            content="marketplace"
          >
            <Button size="sm" variant="secondary">
              {link.label}
            </Button>
          </TrackedLink>
        ))}
      </div>
    </aside>
  );
}
