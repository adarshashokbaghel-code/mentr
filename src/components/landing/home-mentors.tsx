"use client";

import { FeaturedMentors } from "@/components/landing/featured-mentors";

export function HomeMentors() {
  return (
    <section
      id="featured-tutors"
      className="scroll-mt-28 border-b border-hairline bg-white"
    >
      <FeaturedMentors embedded />
    </section>
  );
}
