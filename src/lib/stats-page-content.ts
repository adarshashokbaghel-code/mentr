/** Copy shared by /stats UI and its JSON-LD (server + client safe). */

export const STATS_PAGE_PATH = "/stats";

export const STATS_PRODUCTS = [
  {
    name: "Mentr tutor marketplace",
    path: "/search",
    description:
      "Find verified home and online tutors by subject, class, board and area. Book a free demo and chat on WhatsApp after the tutor accepts. Tutors keep 100% of fees.",
  },
  {
    name: "Learn Python",
    path: "/learnpython",
    description:
      "Free beginner and intermediate Python lessons with practice questions, certificates, and a browser compiler — ₹0, no card required.",
  },
  {
    name: "Loop",
    path: "/loop",
    description:
      "Free company OA practice: timed Python in the browser, company packs, and edutorials for campus and off-campus rounds.",
  },
] as const;

export const STATS_FAQS = [
  {
    question: "Is Mentr free for parents?",
    answer:
      "Yes. Parents can browse verified tutors without logging in, book demos and post requirements for free. There is no upfront charge and no platform fee — you pay the tutor directly for classes.",
  },
  {
    question: "How are tutors on Mentr verified?",
    answer:
      "Every tutor completes a profile with subjects, classes, experience and location before appearing in search. Parents can review profiles and take a trial class before deciding. WhatsApp contact unlocks only after the tutor accepts your request.",
  },
  {
    question: "Do tutors pay commission on Mentr?",
    answer:
      "Parents never pay. Tutors list free and can pitch 2 times a day. Premium is ₹199/month so you can see who asked and call or WhatsApp. There are no coins or lead fees.",
  },
  {
    question: "What is Learn Python on Mentr?",
    answer:
      "Learn Python is a free beginner and intermediate course with interactive lessons, practice, certificates, and a browser compiler at mentr.in/learnpython.",
  },
  {
    question: "What is Loop?",
    answer:
      "Loop is free company OA practice on Mentr. Pick a company pack, read the edutorial, and sit a timed Python round in the browser.",
  },
  {
    question: "Can I find online tutors outside India on Mentr?",
    answer:
      "Yes. Mentr lists home tutors in Indian cities and online tutors who teach students worldwide. Filter by online mode to see tutors available for your time zone.",
  },
] as const;
