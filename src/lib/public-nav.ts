/**
 * Public information architecture for header/footer.
 * Application routes (dashboards, private board) stay out of primary public nav.
 */

import { COMPILER_LINKS } from "@/lib/compilers/paths";

export type PublicNavLink = {
  label: string;
  href: string;
  external?: boolean;
  description?: string;
};

export type PublicNavGroup = {
  id: string;
  label: string;
  /** Primary href when the group label itself is clicked (mobile / compact). */
  href?: string;
  links: PublicNavLink[];
};

export function getPublicNavGroups(): PublicNavGroup[] {
  const learn: PublicNavGroup = {
    id: "learn",
    label: "Learn",
    href: "/learnpython",
    links: [
      {
        label: "Learn Python",
        href: "/learnpython",
        description: "Free Python course — Beginner is live",
      },
      {
        label: "Loop",
        href: "/loop",
        description: "Solve company OA/DSA problems",
      },
      ...COMPILER_LINKS,
    ],
  };

  return [
    {
      id: "find",
      label: "Find",
      href: "/search",
      links: [
        {
          label: "Find tutors",
          href: "/search?tier=regular",
          description: "Verified tutors nearby or online",
        },
        {
          label: "Premium tutors",
          href: "/premiummentors",
          description: "100% verified Premium mentors",
        },
        {
          label: "Post a requirement",
          href: "/parent/signup?next=%2Fparent%2Fdashboard%3Fpost%3D1",
          description: "Tutors pitch to you — compare and book a demo",
        },
        {
          label: "Find mentors",
          href: "/search?tier=regular",
          description: "Career, coding, and skill mentors",
        },
        {
          label: "How it works",
          href: "/how-it-works",
          description: "Search, book a demo, or get pitches",
        },
      ],
    },
    learn,
    {
      id: "resources",
      label: "Resources",
      href: "/blog",
      links: [
        {
          label: "Blog & guides",
          href: "/blog",
          description: "Parent, student, and tutor articles",
        },
        {
          label: "FAQ",
          href: "/faq",
          description: "Fees, verification, and how connect works",
        },
        {
          label: "For parents",
          href: "/parents",
          description: "How parents use Mentr",
        },
        {
          label: "For tutors",
          href: "/for-faculty",
          description: "List free and get found",
        },
      ],
    },
    {
      id: "about",
      label: "About",
      href: "/about",
      links: [
        {
          label: "About Mentr",
          href: "/about",
          description: "What we build and why it stays free",
        },
        {
          label: "Open source",
          href: "/open-source",
          description: "MIT-licensed codebase",
        },
        {
          label: "Safety",
          href: "/safety",
          description: "Verification, reporting, and child safety",
        },
        {
          label: "Contact",
          href: "/contact",
          description: "Support, safety, and partnerships",
        },
        {
          label: "Privacy",
          href: "/privacy",
          description: "How we handle your data",
        },
      ],
    },
  ];
}

export function getFooterColumns(): Record<string, PublicNavLink[]> {
  return {
    Find: [
      { label: "Find a Tutor", href: "/search?tier=regular" },
      { label: "Post a requirement", href: "/parent/signup?next=%2Fparent%2Fdashboard%3Fpost%3D1" },
      { label: "For parents", href: "/parents" },
      { label: "Browse tutors", href: "/search" },
      { label: "Tutors in Bengaluru", href: "/tutors/bengaluru" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Mentr vs other platforms", href: "/comparison" },
    ],
    Learn: [
      { label: "Learn Python", href: "/learnpython" },
      { label: "Loop", href: "/loop" },
      ...COMPILER_LINKS.map(({ label, href }) => ({ label, href })),
    ],
    Resources: [
      { label: "Blog & guides", href: "/blog" },
      { label: "FAQ", href: "/faq" },
      { label: "Online tutor jobs", href: "/online-tutor-jobs" },
      { label: "For faculty", href: "/for-faculty" },
      { label: "Pricing", href: "/mentrpricing" },
    ],
    Company: [
      { label: "About", href: "/about" },
      { label: "Open source", href: "/open-source" },
      { label: "Safety", href: "/safety" },
      { label: "Editorial policy", href: "/editorial-policy" },
      { label: "Contact", href: "/contact" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Cookie policy", href: "/cookie-policy" },
    ],
    Account: [
      { label: "Log in", href: "/login" },
      { label: "Parent signup", href: "/parent/signup" },
      { label: "Become a tutor", href: "/faculty/signup" },
      { label: "Request a feature", href: "/request-feature" },
    ],
  };
}
