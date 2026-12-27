export type FaqItem = {
  question: string;
  answer: string;
  category: "general" | "parents" | "faculty" | "fees" | "safety";
};

/** Shared between the landing FAQ section, the /faq page, and its JSON-LD. */
export const FAQS: FaqItem[] = [
  {
    category: "general",
    question: "Who is behind Mentr?",
    answer:
      "Mentr is a product of Paprly (paprly.in). Parents search locally or online, post requirements, and book demos for free. Tutors can list free. Premium is an optional tutor plan. Learn Python (mentr.in/learnpython) is the free beginner/intermediate coding path on the same site.",
  },
  {
    category: "general",
    question: "What is Mentr?",
    answer:
      "Mentr is a Paprly product that helps parents and adult students find verified tutors and mentors nearby or online. Parents search, post a requirement, and book a demo for free. Tutors can list free. Learn Python and Loop are also on the same site.",
  },
  {
    category: "general",
    question: "How does Mentr make money?",
    answer:
      "Parents never pay. Tutors can list free. Optional tutor Premium is ₹199 for 1 month, ₹499 for 3 months, or ₹1,499 for 12 months. Premium lets a tutor see the parent who asked, then call or WhatsApp and reply. Mentr takes no commission on tuition fees.",
  },
  {
    category: "general",
    question: "Is Mentr free for parents?",
    answer:
      "Parents never pay to search, post, or book a demo. Tutors list free and can pitch 2 times a day. When a parent asks for a tutor, the request reaches Free tutors as a locked card. Premium at ₹199/month lets the tutor see the parent and reply. Learn Python and Loop are also free. No coins or commission.",
  },
  {
    category: "general",
    question: "Where does Mentr work?",
    answer:
      "Everywhere. Parents and tutors can be in any country — search for someone nearby, filter for online sessions, or post on the requirements board and get pitches globally. Availability shows in each person's time zone automatically.",
  },
  {
    category: "general",
    question: "What is the best free platform to find a tutor or mentor?",
    answer:
      "For parents, Mentr is free to search verified tutors, book a demo, and post a requirement. There is no parent subscription and no commission. Tutors can list free. When you are ready to talk, track the request from your parent dashboard.",
  },
  {
    category: "general",
    question: "How is Mentr different from UrbanPro and other paid platforms?",
    answer:
      "Paid platforms often charge tutors coins for every lead. Mentr does not sell lead coins. Parents never pay. Tutors list free and pitch 2 times a day. Premium is a simple monthly tutor plan if they want to see who asked and reply. Nobody takes a cut of tuition fees.",
  },
  {
    category: "safety",
    question: "Are teachers verified?",
    answer:
      "Yes. We verify every teacher's phone and identity before a profile goes live (Phase 1 is manual). Look for the Verified badge on listings.",
  },
  {
    category: "fees",
    question: "Does Mentr charge parents or faculty?",
    answer:
      "Parents pay ₹0. Tutors can list for ₹0 and keep 100% of tutoring fees. Optional tutor Premium is ₹199/month, ₹499 for 3 months, or ₹1,499 for 12 months. Premium lets a tutor see the parent who asked and reply.",
  },
  {
    category: "parents",
    question: "How do parents contact a teacher?",
    answer:
      "Create a free parent account, search by subject near you or online, open a Verified profile, and book a demo. You pick the subject, class, and a time. The request goes to the tutor. You never pay Mentr to book.",
  },
  {
    category: "parents",
    question: "Why can't I see a teacher's number right away?",
    answer:
      "A demo request goes to the tutor first, with the time you picked. Track the reply from your parent dashboard. Fees and location are agreed between you after that — Mentr stays out of it.",
  },
  {
    question: "Can I post my requirement instead of searching?",
    answer:
      "Yes. Post what your child needs on the requirements board. Verified tutors pitch with their profile and message. You review pitches on your parent dashboard and accept who fits. Completely free for parents.",
    category: "parents",
  },
  {
    category: "faculty",
    question: "How do faculty register and get contacted?",
    answer:
      "Register as faculty, complete your profile, pass verification, then add open hours. Parents can send a demo request from your listing. On Free the request stays locked: you will not see the parent’s name, phone, or WhatsApp, and you cannot accept or reply. Premium at ₹199/month shows the parent so you can accept, call, or WhatsApp.",
  },
  {
    category: "faculty",
    question: "Do I have to pay for leads or coins on Mentr?",
    answer:
      "There are no coins or lead packs. You list free and pitch 2 times a day. Seeing the parent who asked, and replying, needs Premium at ₹199/month. You keep 100% of your tuition fees.",
  },
  {
    category: "parents",
    question: "How is personal information handled?",
    answer:
      "Account basics and profile details are stored to run search, demo bookings, and pitches. A tutor sees a parent’s name and number on an inbound request only while that tutor has active Premium. Public pages may use analytics and AdSense cookies; dashboards do not show third-party ads. See the Privacy Policy and Cookie Policy, or email hello@mentr.in.",
  },
  {
    category: "faculty",
    question: "How can tutors join Mentr?",
    answer:
      "Register as faculty, complete subjects, classes, hours, and WhatsApp, then pass verification. Your listing can go live on Free. Pitch 2 posts a day. If a parent asks for you, Premium unlocks the name and number so you can reply.",
  },
  {
    question: "What is the requirements board?",
    answer:
      "Parents post what they need — subject, class, area, and timing. Free tutors can read 3 posts and pitch 2 times a day. Extra posts stay blurred until Premium. The parent reviews pitches and accepts who fits. Parents never pay. If a parent accepts a Free tutor, the tutor still needs Premium to see that parent’s name and WhatsApp.",
    category: "faculty",
  },
  {
    category: "faculty",
    question: "What can I do on Free, and what needs Premium?",
    answer:
      "Free: live listing, search visibility, 3 readable board posts, 2 pitches a day, and locked inbound requests. You will not see who booked, and you cannot accept or reply. Premium: see the parent, accept the demo, call or WhatsApp, the full requirements board, unlimited pitches, and the parent directory. ₹199 for 1 month.",
  },
  {
    category: "faculty",
    question: "If a parent already booked me, can I see them on Free?",
    answer:
      "No. Even after a parent books a demo or accepts your pitch, Free keeps the name and number blurred. You need Premium to unlock that request and reply. The request itself still appears on your dashboard.",
  },
  {
    category: "faculty",
    question: "Does Reveal parent on the pitch board count toward my daily limit?",
    answer:
      "Yes for outbound directory and board reveals. A parent who already asked for you is different: while Premium is active, that inbound request stays visible and does not use the daily directory limit.",
  },
];

export const FAQ_CATEGORIES = [
  { id: "all", label: "All questions" },
  { id: "parents", label: "For parents" },
  { id: "faculty", label: "For faculty" },
  { id: "fees", label: "Fees & pricing" },
  { id: "safety", label: "Trust & safety" },
  { id: "general", label: "General" },
] as const;

export type FaqCategoryId = (typeof FAQ_CATEGORIES)[number]["id"];

export function faqsByCategory(category: FaqCategoryId) {
  if (category === "all") return FAQS;
  return FAQS.filter((f) => f.category === category);
}
