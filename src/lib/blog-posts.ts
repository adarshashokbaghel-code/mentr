export type BlogPillarId =
  | "for-parents"
  | "for-students"
  | "comparison"
  | "exam-prep"
  | "for-tutors"
  | "trust-safety"
  | "career-mentoring"
  | "local-guides";

export type SearchIntent = "informational" | "commercial" | "transactional";
export type FunnelStage = "top" | "mid" | "bottom";

export type BlogPost = {
  slug: string;
  title: string;
  keyword: string;
  intent: SearchIntent;
  funnel: FunnelStage;
  pillar: BlogPillarId;
  description: string;
  /** Week in the 12-week publishing calendar (1–12), if scheduled */
  publishWeek?: number;
  /** Cornerstone posts linked from footer & homepage */
  featured?: boolean;
  /** Primary CTA label */
  cta: string;
  ctaHref: string;
};

export type BlogPillar = {
  id: BlogPillarId;
  label: string;
  shortLabel: string;
  description: string;
  tint: "sage" | "butter" | "coral" | "lavender";
};

export const BLOG_PILLARS: BlogPillar[] = [
  {
    id: "for-parents",
    label: "Find-a-Tutor Guides",
    shortLabel: "For parents",
    description:
      "Parent-facing guides on finding, vetting, and hiring the right home tutor.",
    tint: "lavender",
  },
  {
    id: "for-students",
    label: "Student Guides",
    shortLabel: "For students",
    description:
      "Study plans, AI tools, finding mentors, and getting the most from tutoring — written for Class 6–12 and entrance-prep students in India and abroad.",
    tint: "lavender",
  },
  {
    id: "comparison",
    label: "Comparison & Alternatives",
    shortLabel: "Comparisons",
    description:
      "Bottom-funnel comparisons for parents and tutors evaluating platforms.",
    tint: "butter",
  },
  {
    id: "exam-prep",
    label: "Exam Prep Guides",
    shortLabel: "Exam prep",
    description:
      "JEE, NEET, and board-exam timelines, weightage, and mentor selection.",
    tint: "sage",
  },
  {
    id: "for-tutors",
    label: "Tutor-Side Guides",
    shortLabel: "For tutors",
    description:
      "How to become a tutor, price sessions, and get students without paying for leads.",
    tint: "coral",
  },
  {
    id: "trust-safety",
    label: "Trust & Safety",
    shortLabel: "Trust & safety",
    description:
      "Verification, safety checklists, and what every parent should confirm before day one.",
    tint: "sage",
  },
  {
    id: "career-mentoring",
    label: "Career & Skill Mentoring",
    shortLabel: "Career mentoring",
    description:
      "Beyond academics — career mentors, skill coaching, and mentorship vs tutoring.",
    tint: "lavender",
  },
  {
    id: "local-guides",
    label: "Local Landing Guides",
    shortLabel: "Local guides",
    description:
      "City and area-specific tutor guides for Bengaluru neighbourhoods.",
    tint: "butter",
  },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "best-free-tutor-platforms-india",
    title: "Best Free Platforms to Find a Tutor or Mentor in India (2026 List)",
    keyword: "best free tutor finder platform india",
    intent: "commercial",
    funnel: "bottom",
    pillar: "comparison",
    description: "The best free tutor-finding platforms in India compared — features, reach, and what each one costs tutors.",
    cta: "Find a teacher",
    ctaHref: "/search",
  },
  {
    slug: "urbanpro-alternatives",
    title: "UrbanPro Alternatives: 5 Platforms Worth Trying in 2026",
    keyword: "urbanpro alternative",
    intent: "commercial",
    funnel: "bottom",
    pillar: "comparison",
    description: "Five tutor platforms worth comparing to UrbanPro — including free options with no lead fees.",
    cta: "Try Mentr",
    ctaHref: "/search",
  },
  {
    slug: "teacheron-alternatives",
    title: "TeacherOn Alternatives in 2026: Free Platforms Worth Trying",
    keyword: "TeacherOn alternative",
    intent: "commercial",
    funnel: "bottom",
    pillar: "comparison",
    featured: true,
    description: "Best TeacherOn alternatives for parents and tutors in India — compare options including Mentr, with no coins or commission.",
    cta: "Try Mentr free",
    ctaHref: "/search",
  },
  {
    slug: "mentr-vs-urbanpro",
    title: "Mentr vs UrbanPro: Which Is Better for Finding a Tutor in 2026?",
    keyword: "mentr vs urbanpro",
    intent: "commercial",
    funnel: "bottom",
    pillar: "comparison",
    description: "Fees, reach, profiles, and lead costs — an honest side-by-side for parents and tutors choosing a platform.",
    featured: true,
    cta: "Search tutors free",
    ctaHref: "/search",
  },
  {
    slug: "how-tutoring-platforms-make-money",
    title: "Coins, Leads & Commissions: How Tutoring Platforms Really Make Money",
    keyword: "how do tutoring platforms make money",
    intent: "informational",
    funnel: "mid",
    pillar: "comparison",
    description: "The business model behind tutoring marketplaces — coins, lead packs, subscriptions, and agency cuts explained.",
    cta: "Join Mentr free",
    ctaHref: "/faculty/signup",
  },
  {
    slug: "online-indian-tutor-for-nri-kids",
    title: "Online Indian Tutors for NRI Kids: CBSE, Maths & Hindi (UK, US, UAE, Canada)",
    keyword: "online Indian tutor for NRI kids",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-parents",
    description: "How NRI families find an online tutor from India: matching CBSE, GCSE or US curriculum, session times across time zones, typical fees, and how to check a tutor before paying.",
    cta: "Find a tutor",
    ctaHref: "/search",
  },
  {
    slug: "how-much-do-online-tutors-charge-in-india",
    title: "How Much Do Online Tutors Charge in India? (2026 Fee Guide)",
    keyword: "how much do online tutors charge in India",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-parents",
    description: "Online tutor fees in India by class — rough ₹/hour ranges for school and entrance, plus how to talk budget before you hire.",
    featured: true,
    cta: "Find a Tutor",
    ctaHref: "/search",
  },
  {
    slug: "how-to-login-mentr",
    title: "Mentr Login: Parent, Tutor & Learn — Correct Links (2026)",
    keyword: "mentr login",
    intent: "transactional",
    funnel: "bottom",
    pillar: "trust-safety",
    featured: true,
    description: "Mentr login for parents and tutors — open the right page, OTP tips, and free signup. Also free Learn Python.",
    cta: "Open login chooser",
    ctaHref: "/login",
  },
  {
    slug: "what-is-loop-by-mentr",
    title: "What Is Loop by Mentr? Free Company OA Practice Explained",
    keyword: "what is Loop by Mentr",
    intent: "informational",
    funnel: "top",
    pillar: "for-students",
    description:
      "Loop by Mentr is free company OA / DSA practice: timed Python in the browser, company packs, and edutorials — campus or off-campus.",
    featured: true,
    cta: "Open Loop",
    ctaHref: "/loop",
  },
  {
    slug: "free-company-oa-practice",
    title: "Free Company OA Practice: DSA Packs, Timed Python, Edutorials",
    keyword: "free company OA practice",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-students",
    description:
      "How to practise company-specific OAs free on Loop — pick a pack, read the edutorial, sit a timed Python round, then run it again.",
    featured: true,
    cta: "Open company DSA sheet",
    ctaHref: "/loop/sheet",
  },
  {
    slug: "solve-dsa-oa-problems",
    title: "Solve DSA OA Problems: Timed Company Practice in Python",
    keyword: "solve DSA OA problems",
    intent: "transactional",
    funnel: "bottom",
    pillar: "for-students",
    description:
      "Solve DSA OA problems under a clock: constraints, patterns, Python, hidden tests, and free company packs on Loop by Mentr.",
    featured: true,
    cta: "Solve DSA OA problems",
    ctaHref: "/loop/sheet",
  },
  {
    slug: "dsa-oa-practice",
    title: "DSA OA Practice: Company Packs, Timers, and Weekly Plan",
    keyword: "DSA OA practice",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-students",
    description:
      "DSA OA practice that matches a real online assessment: company packs, a timer, hidden tests, and a weekly plan on Loop.",
    featured: true,
    cta: "Start DSA OA practice",
    ctaHref: "/loop/sheet",
  },
  {
    slug: "how-to-solve-oa-coding-problems",
    title: "How to Solve OA Coding Problems Under a Company Clock",
    keyword: "how to solve OA coding problems",
    intent: "informational",
    funnel: "mid",
    pillar: "for-students",
    description:
      "How to solve OA coding problems: read both prompts, match complexity to n, submit a correct solution, then optimise.",
    cta: "Practise OA coding",
    ctaHref: "/loop/sheet",
  },
  {
    slug: "amazon-oa-practice",
    title: "Amazon OA Practice: Patterns, 90-Minute Mocks, Free Pack",
    keyword: "Amazon OA practice",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-students",
    description:
      "Amazon OA practice for coding rounds: greedy, arrays, binary search, a 90-minute mock, and the free Amazon pack on Loop.",
    cta: "Open Amazon pack",
    ctaHref: "/loop/sheet?company=amazon",
  },
  {
    slug: "google-oa-practice",
    title: "Google OA Practice: DP, Graphs, Binary Search, Timed Mocks",
    keyword: "Google OA practice",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-students",
    description:
      "Google OA practice for coding screens: DP, graphs, binary search, strings, a 90-minute mock, and the free Google pack on Loop.",
    cta: "Open Google pack",
    ctaHref: "/loop/sheet?company=google",
  },
  {
    slug: "company-oa-questions",
    title: "Company OA Questions: Practice Packs by Employer",
    keyword: "company OA questions",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-students",
    description:
      "Company OA questions by pack — Google, Amazon, TCS, Infosys, and more — with timed Python practice and edutorials on Loop.",
    cta: "Browse company OA questions",
    ctaHref: "/loop/sheet",
  },
  {
    slug: "off-campus-oa-practice",
    title: "Off Campus OA Practice: Company Mocks on Short Notice",
    keyword: "off campus OA practice",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-students",
    description:
      "Off campus OA practice for short-notice invites: company packs, a 72-hour plan, timed Python, and aptitude on Loop.",
    cta: "Start off campus OA practice",
    ctaHref: "/loop",
  },
  {
    slug: "half-yearly-exam-low-marks-what-parents-should-do",
    title: "Low Marks in Half-Yearly Exams? What Parents Should Do Next (2026)",
    keyword: "half yearly exam low marks what to do",
    intent: "informational",
    funnel: "mid",
    pillar: "for-parents",
    description:
      "Child scored low in half-yearly exams? A calm 4-week plan: what to say, how to read answer sheets, when tuition helps, and how to find a verified tutor free.",
    publishWeek: 39,
    cta: "Find a verified tutor",
    ctaHref: "/search",
  },
  {
    slug: "cbse-class-10-two-board-exams-2027-parents-guide",
    title: "CBSE Class 10 Two Board Exams 2027: Complete Parent Guide",
    keyword: "cbse class 10 two board exams 2027",
    intent: "informational",
    funnel: "top",
    pillar: "exam-prep",
    description:
      "CBSE Class 10 2027: first exam compulsory (Feb), second optional (May) for up to 3 subjects. Rules, month-by-month plan, and when a tutor helps.",
    publishWeek: 39,
    cta: "Find CBSE Class 10 tutors",
    ctaHref: "/search",
  },
  {
    slug: "how-to-find-a-tutor-in-bengaluru",
    title: "How to Find a Tutor in Bengaluru (2026 Parent Guide)",
    keyword: "how to find a tutor in Bengaluru",
    intent: "transactional",
    funnel: "mid",
    pillar: "for-parents",
    description:
      "Step-by-step: find a verified tutor in Bengaluru — subject, board, home vs online, fees, and free hiring on Mentr.",
    featured: true,
    cta: "Find a Tutor",
    ctaHref: "/find-tutor",
  },
  {
    slug: "how-to-find-a-verified-online-tutor",
    title: "How to Find a Verified Online Tutor (Safe Hiring Checklist)",
    keyword: "how to find a verified online tutor",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-parents",
    description:
      "What verified should mean, how to trial online, and how to hire free on Mentr without lead fees.",
    cta: "Find a Tutor",
    ctaHref: "/find-tutor",
  },
  {
    slug: "best-way-to-find-a-cbse-tutor",
    title: "Best Way to Find a CBSE Tutor (NCERT & Boards)",
    keyword: "best way to find a CBSE tutor",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-parents",
    description:
      "How to hire a CBSE tutor who follows NCERT and board answer style — plus free search on Mentr.",
    cta: "Find a Tutor",
    ctaHref: "/find-tutor",
  },
  {
    slug: "find-a-maths-tutor-online",
    title: "Find a Maths Tutor Online (Class 6–12 Parent Guide)",
    keyword: "find a maths tutor online",
    intent: "transactional",
    funnel: "mid",
    pillar: "for-parents",
    description:
      "How to find an online maths tutor — what to write in your request, how to trial, and where to start on Mentr.",
    cta: "Find a Tutor",
    ctaHref: "/find-tutor",
  },
  {
    slug: "how-to-find-a-home-tutor",
    title: "How to Find a Home Tutor (Safety & Fit Checklist)",
    keyword: "how to find a home tutor",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-parents",
    description:
      "Practical checklist to find a home tutor — verification, first visit, trial fees, and free connect on Mentr.",
    cta: "Find a Tutor",
    ctaHref: "/find-tutor",
  },
  {
    slug: "online-vs-offline-tutoring",
    title: "Online vs Offline Tutoring — Which Should Parents Choose?",
    keyword: "online vs offline tutoring",
    intent: "informational",
    funnel: "mid",
    pillar: "for-parents",
    description:
      "Online vs home tutoring for Indian families — when each wins, and how to filter both on Mentr.",
    cta: "Find a Tutor",
    ctaHref: "/find-tutor",
  },
  {
    slug: "how-much-does-a-private-tutor-cost",
    title: "How Much Does a Private Tutor Cost in India? (2026)",
    keyword: "how much does a private tutor cost",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-parents",
    description:
      "Private tutor cost ranges in India by class and mode — plus how to talk budget before you hire on Mentr.",
    featured: true,
    cta: "Find a Tutor",
    ctaHref: "/find-tutor",
  },
  {
    slug: "how-to-choose-a-tutor-for-class-10",
    title: "How to Choose a Tutor for Class 10 Boards",
    keyword: "how to choose a tutor for Class 10",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-parents",
    description:
      "Class 10 tutor checklist — board match, weak chapters, past papers, and free hiring on Mentr.",
    cta: "Find a Tutor",
    ctaHref: "/find-tutor",
  },
  {
    slug: "mentr-premium-mentor-guide",
    title: "Mentr Premium for Mentors: Features, Pricing & How It Works",
    keyword: "Mentr Premium mentor guide",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-tutors",
    description:
      "Full walkthrough of Mentr Premium — Free vs Premium, upgrade steps, parent directory, unlimited pitches, and where to find every feature.",
    featured: true,
    cta: "Compare plans & upgrade",
    ctaHref: "/mentrpricing",
  },
  {
    slug: "how-to-become-a-home-tutor-india",
    title: "How to Become a Home Tutor in India: A Step-by-Step Guide",
    keyword: "how to become a home tutor india",
    intent: "informational",
    funnel: "top",
    pillar: "for-tutors",
    description:
      "From qualifications to your first student — a practical guide to starting as a home tutor in India.",
    publishWeek: 4,
    featured: true,
    cta: "Create free profile",
    ctaHref: "/faculty/signup",
  },
  {
    slug: "how-to-price-tutoring-sessions",
    title: "How to Price Your Tutoring Sessions (City-Wise Benchmarks for 2026)",
    keyword: "how to price tutoring sessions india",
    intent: "informational",
    funnel: "mid",
    pillar: "for-tutors",
    description:
      "What tutors charge in Bengaluru, Mumbai, Delhi and beyond — by subject, class, and experience level.",
    cta: "List on Mentr",
    ctaHref: "/faculty/signup",
  },
  {
    slug: "get-tutoring-students-free",
    title: "5 Free Ways to Get More Tutoring Students Without Paying for Leads",
    keyword: "get tutoring students free",
    intent: "informational",
    funnel: "mid",
    pillar: "for-tutors",
    description:
      "Five proven ways to find students without buying leads — profiles, requirements board, referrals, and more.",
    publishWeek: 8,
    cta: "Join Mentr free",
    ctaHref: "/faculty/signup",
  },
  {
    slug: "freelance-tutor-vs-coaching-institute",
    title: "Freelance Tutor vs Coaching Institute Employee: Which Pays Better?",
    keyword: "freelance tutor vs coaching institute",
    intent: "informational",
    funnel: "top",
    pillar: "for-tutors",
    description:
      "Income, flexibility, and career growth — comparing freelance tutoring with coaching institute roles.",
    cta: "Start freelancing",
    ctaHref: "/faculty/signup",
  },
  {
    slug: "how-to-write-tutor-profile",
    title: "How to Write a Tutor Profile That Actually Gets Chosen",
    keyword: "how to write tutor profile",
    intent: "transactional",
    funnel: "bottom",
    pillar: "for-tutors",
    description:
      "Profile photo, bio, subjects, availability, and proof — what makes parents pick your listing.",
    cta: "Create your profile",
    ctaHref: "/faculty/signup",
  },
  {
    slug: "tutoring-platform-lead-fees",
    title: "Why You Shouldn't Have to Pay for Every Lead as a Tutor",
    keyword: "tutoring platform lead fees",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-tutors",
    description:
      "How lead fees and coin systems hurt tutors — and platforms that let you keep 100% of your fees.",
    cta: "List free on Mentr",
    ctaHref: "/faculty/signup",
  },
  {
    slug: "how-mentr-verifies-tutors",
    title: "How Mentr Verifies Every Tutor Before They Go Live",
    keyword: "mentr tutor verification",
    intent: "informational",
    funnel: "bottom",
    pillar: "trust-safety",
    description:
      "Our verification process step by step — identity checks, the Verified badge, and what parents can trust.",
    publishWeek: 11,
    cta: "Browse verified tutors",
    ctaHref: "/search",
  },
  {
    slug: "tutor-safety-checklist-parents",
    title: "Tutor Safety Checklist: What Every Parent Should Confirm Before Day 1",
    keyword: "tutor safety checklist for parents",
    intent: "informational",
    funnel: "top",
    pillar: "trust-safety",
    description:
      "A pre-session safety checklist — ID verification, references, first-meeting tips, and ongoing checks.",
    cta: "Find safe tutors",
    ctaHref: "/search",
  },
  {
    slug: "online-tutoring-safety-kids",
    title: "Online Tutoring Safety: Protecting Your Child in Virtual Sessions",
    keyword: "online tutoring safety for kids",
    intent: "informational",
    funnel: "top",
    pillar: "trust-safety",
    description:
      "Screen sharing, camera policies, session recording, and red flags — keeping kids safe in online tutoring.",
    cta: "Search online tutors",
    ctaHref: "/search",
  },
  {
    slug: "how-to-find-verified-tutor-online",
    title: "How to Find a Verified Tutor Online (What to Check Before You Book)",
    keyword: "verified tutor online",
    intent: "commercial",
    funnel: "mid",
    pillar: "trust-safety",
    featured: true,
    description:
      "What 'verified tutor' actually means — ID checks, qualification proof, trial sessions, and red flags when hiring online.",
    cta: "Browse verified tutors",
    ctaHref: "/search",
  },
  {
    slug: "home-tutor-in-mumbai",
    title: "Home Tutor in Mumbai: Fees, Areas, and How to Book",
    keyword: "home tutor in Mumbai",
    intent: "commercial",
    funnel: "bottom",
    pillar: "local-guides",
    featured: true,
    description:
      "How Mumbai parents find a home tutor for CBSE and ICSE — Andheri to Powai fees, what to ask, and a free way to post the requirement.",
    cta: "See tutors in Mumbai",
    ctaHref: "/tutors/mumbai",
  },
  {
    slug: "maths-tutor-in-delhi",
    title: "Maths Tutor in Delhi: Class 8 to JEE, Fees and Where to Look",
    keyword: "maths tutor in Delhi",
    intent: "commercial",
    funnel: "bottom",
    pillar: "local-guides",
    featured: true,
    description:
      "Delhi NCR maths tuition from Class 8 through JEE — typical hourly fees, home vs online, and how to compare verified tutors.",
    cta: "See tutors in Delhi",
    ctaHref: "/tutors/delhi",
  },
  {
    slug: "home-tutor-in-hyderabad",
    title: "Home Tutor in Hyderabad: Subjects, Fees, and Local Areas",
    keyword: "home tutor in Hyderabad",
    intent: "commercial",
    funnel: "bottom",
    pillar: "local-guides",
    featured: true,
    description:
      "Home tutors in Hyderabad for CBSE and state board — Gachibowli, Madhapur, and Banjara Hills, with current fee ranges.",
    cta: "See tutors in Hyderabad",
    ctaHref: "/tutors/hyderabad",
  },
  {
    slug: "cbse-tutor-in-pune",
    title: "CBSE Tutor in Pune: Class 9–12 Maths, Science, and English",
    keyword: "CBSE tutor in Pune",
    intent: "commercial",
    funnel: "bottom",
    pillar: "local-guides",
    featured: true,
    description:
      "Find a CBSE tutor in Pune for board years — Kothrud, Baner, and Viman Nagar, plus what a useful trial class looks like.",
    cta: "See tutors in Pune",
    ctaHref: "/tutors/pune",
  },
  {
    slug: "home-tutor-in-chennai",
    title: "Home Tutor in Chennai: Fees, Areas, and How to Book",
    keyword: "home tutor in Chennai",
    intent: "commercial",
    funnel: "bottom",
    pillar: "local-guides",
    featured: true,
    description:
      "How Chennai parents find a home tutor for CBSE and state board — Adyar, Velachery, and Anna Nagar fees, and a free way to post the requirement.",
    cta: "See tutors in Chennai",
    ctaHref: "/tutors/chennai",
  },
  {
    slug: "home-tutor-in-kolkata",
    title: "Home Tutor in Kolkata: Fees, Areas, and How to Book",
    keyword: "home tutor in Kolkata",
    intent: "commercial",
    funnel: "bottom",
    pillar: "local-guides",
    featured: true,
    description:
      "Home tutors in Kolkata for CBSE and ICSE — Salt Lake, New Town, and south Kolkata, with 2026 hourly ranges.",
    cta: "See tutors in Kolkata",
    ctaHref: "/tutors/kolkata",
  },
  {
    slug: "how-to-find-tutor-online-safely",
    title: "How to Find a Tutor Online Safely — Parent Checklist",
    keyword: "how to find tutor online safely",
    intent: "informational",
    funnel: "top",
    pillar: "trust-safety",
    description:
      "Safety checklist for finding tutors online — verification, trials, and red flags before you book.",
    cta: "Find verified tutors",
    ctaHref: "/find-verified-online-tutors",
  },
  {
    slug: "become-online-tutor-get-students",
    title: "Become an Online Tutor & Get Students — Free on Mentr",
    keyword: "become online tutor get students",
    intent: "transactional",
    funnel: "bottom",
    pillar: "for-tutors",
    description:
      "Become an online tutor and get students without paying for leads — free profile on Mentr.",
    cta: "List free",
    ctaHref: "/online-tutor-jobs",
  },
  {
    slug: "how-students-find-free-tutor-online-india",
    title:
      "How Students Can Find a Free Tutor or Mentor Online in India (2026 Guide)",
    keyword: "how to find free tutor online India students",
    intent: "informational",
    funnel: "top",
    pillar: "for-students",
    description:
      "Step-by-step guide for students in India to find verified tutors and mentors online for free — CBSE, ICSE, JEE, NEET, coding, and spoken English without platform fees.",
    publishWeek: 13,
    featured: true,
    cta: "Find tutors free",
    ctaHref: "/find-online-tutors/india",
  },
  {
    slug: "ai-study-tools-students-2026",
    title:
      "AI Study Tools for Students in 2026: What Helps Exam Prep (and What Is Cheating)",
    keyword: "AI study tools for students 2026",
    intent: "informational",
    funnel: "top",
    pillar: "for-students",
    description:
      "A practical guide to using ChatGPT, note apps, and AI tutors for homework and board exams — plus when AI crosses the line and why a human mentor still matters.",
    publishWeek: 14,
    featured: true,
    cta: "Find a study mentor",
    ctaHref: "/find-mentors-near-me",
  },
  {
    slug: "cbse-class-12-board-exam-study-plan-2027",
    title:
      "CBSE Class 12 Board Exam Study Plan 2027: Month-by-Month for Students",
    keyword: "CBSE Class 12 board exam study plan 2027",
    intent: "informational",
    funnel: "mid",
    pillar: "for-students",
    description:
      "A realistic Class 12 CBSE revision calendar from September 2026 to March 2027 — subject priorities, mock tests, and when to bring in a tutor for Physics, Maths, and Chemistry.",
    publishWeek: 15,
    cta: "Find board exam tutors",
    ctaHref: "/find-verified-online-tutors/india",
  },
  {
    slug: "how-students-prepare-for-tutor-sessions",
    title:
      "How Students Should Prepare for Tutor Sessions (So Every Hour Counts)",
    keyword: "how to prepare for tutoring session student",
    intent: "informational",
    funnel: "mid",
    pillar: "for-students",
    description:
      "Before, during, and after checklist for students — questions to bring, how to use trial sessions, and habits that make tutoring worth the time (and your parents' trust).",
    publishWeek: 16,
    cta: "Search tutors",
    ctaHref: "/search",
  },
  {
    slug: "mentr-free-open-source-guide-students-parents",
    title:
      "Why Mentr Is Free for Students and Parents — What to Know Before You Search",
    keyword: "Mentr free tutoring platform students parents",
    intent: "commercial",
    funnel: "bottom",
    pillar: "for-students",
    description:
      "Parents search, book demos, and post requirements on Mentr at ₹0. Tutors list free. Premium is ₹199/month when a tutor wants to see who asked and reply.",
    publishWeek: 17,
    cta: "See pricing",
    ctaHref: "/pricing",
  },
  {
    slug: "contribute-to-mentr-open-source",
    title:
      "How Mentr Works for Families and Tutors — Search, Demos, and Premium",
    keyword: "how Mentr tutor platform works",
    intent: "informational",
    funnel: "top",
    pillar: "trust-safety",
    description:
      "Mentr is a proprietary Paprly product. Parents never pay. Tutors list free and can pitch 2 times a day. Premium at ₹199/month lets a tutor see who asked and reply.",
    featured: false,
    cta: "Product overview",
    ctaHref: "/open-source",
  },
  {
    slug: "merge-pdf-online-free",
    title: "Merge PDF Online Free — Private Browser Tool for Tutors & Parents",
    keyword: "merge pdf online free",
    intent: "informational",
    funnel: "top",
    pillar: "for-tutors",
    description:
      "Combine PDFs free without uploading files. A private way to merge homework packs in the browser.",
    publishWeek: 38,
    cta: "More guides",
    ctaHref: "/blog",
  },
  {
    slug: "compress-pdf-for-whatsapp",
    title: "Compress PDF for WhatsApp Free — Shrink Homework Files Privately",
    keyword: "compress pdf for whatsapp",
    intent: "informational",
    funnel: "top",
    pillar: "for-parents",
    description:
      "Shrink PDFs for WhatsApp without uploading. Free browser compress for tutors and parents in India.",
    publishWeek: 38,
    cta: "More guides",
    ctaHref: "/blog",
  },
  {
    slug: "worksheet-generator-india",
    title: "Classroom Printables for Tutors in India — Free PDF Tools",
    keyword: "worksheet generator India",
    intent: "informational",
    funnel: "top",
    pillar: "for-tutors",
    description:
      "Printable classroom helpers for tutors in India — name tags, study timetables, and private PDF steps.",
    publishWeek: 38,
    cta: "More guides",
    ctaHref: "/blog",
  },
  {
    slug: "study-timetable-pdf-students",
    title: "Study Timetable PDF for Students — Free Weekly Plan Generator",
    keyword: "timetable PDF for students",
    intent: "informational",
    funnel: "top",
    pillar: "for-students",
    description:
      "Build a weekly study plan and download a printable PDF. Free for Class 6–12 and board revision.",
    publishWeek: 38,
    cta: "More guides",
    ctaHref: "/blog",
  },
  {
    slug: "images-to-pdf-homework",
    title: "Images to PDF Free — Turn Homework Photos into One File",
    keyword: "images to pdf homework",
    intent: "informational",
    funnel: "top",
    pillar: "for-parents",
    description:
      "Convert JPG/PNG homework photos to one PDF in your browser. Free, private, reorder pages — then share on WhatsApp.",
    publishWeek: 38,
    cta: "More guides",
    ctaHref: "/blog",
  },
  {
    slug: "split-pdf-online-free",
    title: "Split PDF Online Free — Extract Pages Privately for Class & WhatsApp",
    keyword: "split pdf online free",
    intent: "informational",
    funnel: "top",
    pillar: "for-tutors",
    description:
      "Split PDFs into page ranges or one file per page. A private browser method for tutors and parents — no upload.",
    publishWeek: 38,
    cta: "More guides",
    ctaHref: "/blog",
  },
  {
    slug: "organize-pdf-pages-free",
    title: "Organize PDF Pages Free — Reorder & Delete Pages in Browser",
    keyword: "reorder pdf pages free",
    intent: "informational",
    funnel: "top",
    pillar: "for-tutors",
    description:
      "Fix out-of-order scans: reorder or delete PDF pages free. Private, no signup — built for tutors and parents.",
    publishWeek: 38,
    cta: "More guides",
    ctaHref: "/blog",
  },
  {
    slug: "extract-text-from-pdf-free",
    title: "Extract Text from PDF Free — Copy Notes Without Uploading",
    keyword: "extract text from pdf free",
    intent: "informational",
    funnel: "top",
    pillar: "for-students",
    description:
      "Pull text out of typed PDFs for quizzes and notes. Free, browser-only — best for text-based files.",
    publishWeek: 38,
    cta: "More guides",
    ctaHref: "/blog",
  },
  {
    slug: "name-tag-generator-classroom",
    title: "Free Name Tag Generator for Classroom & Tuition — Printable PDF",
    keyword: "name tag generator classroom",
    intent: "informational",
    funnel: "top",
    pillar: "for-tutors",
    description:
      "Printable desk labels and name tags as PDF. Free for tutors, camps, and workshops — no signup.",
    publishWeek: 38,
    cta: "More guides",
    ctaHref: "/blog",
  },
  {
    slug: "word-counter-reading-time-students",
    title: "Free Word Counter & Reading Time for Students — Essay Limits",
    keyword: "word counter for students",
    intent: "informational",
    funnel: "top",
    pillar: "for-students",
    description:
      "Count words, characters, and reading time for essays and homework. Free — text stays in your browser.",
    publishWeek: 38,
    cta: "More guides",
    ctaHref: "/blog",
  },
  {
    slug: "book-a-demo-class-with-a-tutor-india",
    title: "How to Book a Demo Class with a Tutor in India",
    keyword: "book a demo class with a tutor",
    intent: "transactional",
    funnel: "bottom",
    pillar: "for-parents",
    description:
      "Book an online demo with a verified tutor: what to fill in, when a Premium tutor sees your number, and how to track Waiting, Accepted, or Declined. Free on Mentr.",
    publishWeek: 41,
    cta: "Book a demo",
    ctaHref: "/search",
  },
  {
    slug: "book-a-mentor-for-your-child",
    title: "Book a Mentor for Your Child: What the First Session Should Cover",
    keyword: "book a mentor for your child",
    intent: "commercial",
    funnel: "bottom",
    pillar: "for-parents",
    description:
      "When to book a mentor instead of a subject tutor, what to write in the demo note, and what to ask in the first online session.",
    publishWeek: 41,
    cta: "Find a mentor",
    ctaHref: "/search",
  },
  {
    slug: "how-to-run-python-code-online",
    title: "How to Run Python Code Online (Free, No Install)",
    keyword: "how to run python code online",
    intent: "informational",
    funnel: "top",
    pillar: "for-students",
    description:
      "Run Python in your browser in under a minute: write code, press Run, answer input(), read errors and save your file. A free, no-install guide for beginners.",
    publishWeek: 41,
    cta: "Open the Python compiler",
    ctaHref: "/openpythoncompiler",
  },
  {
    slug: "online-python-compiler-with-input",
    title: "Online Python Compiler With input(): How It Works",
    keyword: "online python compiler with input",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-students",
    description:
      "Why input() breaks in many online Python compilers, the two ways browsers handle it, and how to run quizzes and games that ask questions as they go.",
    publishWeek: 41,
    cta: "Try input() in the compiler",
    ctaHref: "/openpythoncompiler",
  },
  {
    slug: "python-compiler-for-mobile",
    title: "Python Compiler for Mobile: Code Python on Your Phone",
    keyword: "python compiler for mobile",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-students",
    description:
      "How to write and run Python on an Android phone or iPhone without an app: what works, what doesn't, and tips for typing code on a small screen.",
    publishWeek: 41,
    cta: "Open it on your phone",
    ctaHref: "/openpythoncompiler",
  },
  {
    slug: "best-free-online-python-compiler-for-beginners",
    title: "Best Free Online Python Compiler for Beginners: A Checklist",
    keyword: "best free online python compiler for beginners",
    intent: "commercial",
    funnel: "bottom",
    pillar: "for-students",
    description:
      "Browser-based compiler, server-based compiler, notebook or full IDE? An honest checklist for picking a free online Python compiler as a beginner.",
    publishWeek: 41,
    cta: "Try Mentr's Python compiler",
    ctaHref: "/openpythoncompiler",
  },
  {
    slug: "is-python-compiled-or-interpreted",
    title: "Is Python Compiled or Interpreted? A Clear Answer",
    keyword: "is python compiled or interpreted",
    intent: "informational",
    funnel: "top",
    pillar: "for-students",
    description:
      "Python is both: CPython compiles your code to bytecode, then interprets it. What that means, why “online Python compiler” is still the right search, and how to see bytecode yourself.",
    publishWeek: 41,
    cta: "Run Python in your browser",
    ctaHref: "/openpythoncompiler",
  },
  {
    slug: "free-python-compiler",
    title: "Free Python Compiler: Run Homework in the Browser",
    keyword: "free python compiler",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-students",
    description:
      "What a free Python compiler actually is, what to check before you paste homework, and how Mentr runs Python in the browser with nothing to install.",
    publishWeek: 48,
    featured: true,
    cta: "Open the free compiler",
    ctaHref: "/openpythoncompiler",
  },
  {
    slug: "online-python-ide",
    title: "Online Python IDE: Editor, Folders, Share — Free in Your Browser",
    keyword: "online python ide",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-students",
    description:
      "What an online Python IDE needs beyond a Run button: Monaco editor, folders and imports, share links, and zip projects. Free browser IDE checklist for 2026.",
    publishWeek: 48,
    featured: true,
    cta: "Open the online Python IDE",
    ctaHref: "/openpythoncompiler",
  },
  {
    slug: "share-python-code-online",
    title: "Share Python Code Online With a Link (No GitHub Needed)",
    keyword: "share python code online",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-students",
    description:
      "How to share Python homework with a runnable link instead of WhatsApp paste. Snapshot URLs, read-only + fork, and multi-file projects for class.",
    publishWeek: 48,
    cta: "Share from the compiler",
    ctaHref: "/openpythoncompiler",
  },
  {
    slug: "python-in-browser-webassembly",
    title: "How Python Runs in the Browser With WebAssembly",
    keyword: "python in browser webassembly",
    intent: "informational",
    funnel: "top",
    pillar: "for-students",
    description:
      "Pyodide, Web Workers, and SharedArrayBuffer explained: how an online Python compiler runs CPython in your tab without executing code on a server.",
    publishWeek: 48,
    cta: "See the architecture",
    ctaHref: "/openpythoncompiler/how-it-works",
  },
  {
    slug: "online-python-compiler-for-students-india",
    title: "Online Python Compiler for Students in India (Phone + Lab)",
    keyword: "online python compiler for students india",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-students",
    description:
      "GEO guide for Indian school and coaching students: free browser Python, input(), mobile tabs, share links, and practice flow for board practicals.",
    publishWeek: 48,
    cta: "Open free student compiler",
    ctaHref: "/openpythoncompiler",
  },
  {
    slug: "online-python-compiler-with-numpy",
    title: "Online Python Compiler With numpy: Arrays in Your Browser",
    keyword: "online python compiler with numpy",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-students",
    description:
      "Run import numpy online without Anaconda. How Pyodide compilers load scientific packages, what works, and a ready snippet to try.",
    publishWeek: 48,
    cta: "Run numpy online",
    ctaHref: "/openpythoncompiler",
  },
  {
    slug: "multi-file-python-online",
    title: "Multi-File Python Online: Folders, Imports, and Zip Projects",
    keyword: "multi file python online",
    intent: "commercial",
    funnel: "mid",
    pillar: "for-students",
    description:
      "Import across folders in a browser Python IDE. Package layout, rename/move, zip import/export, and a classroom demo script.",
    publishWeek: 48,
    cta: "Try folders + imports",
    ctaHref: "/openpythoncompiler",
  },
  {
    slug: "best-way-to-learn-python-free",
    title: "The Best Way to Learn Python Free (Without a 60-Hour Course)",
    keyword: "learn Python free",
    intent: "commercial",
    funnel: "bottom",
    pillar: "for-students",
    description:
      "The best free way to learn Python: 10 short lessons, 500+ practice questions and a browser compiler. ₹0, no card. From print() to a project you build.",
    publishWeek: 42,
    cta: "Learn Python free",
    ctaHref: "/learnpython",
  },
  {
    slug: "how-to-learn-python-for-beginners",
    title: "How to Learn Python for Beginners, Step by Step",
    keyword: "how to learn Python for beginners",
    intent: "informational",
    funnel: "top",
    pillar: "for-students",
    description:
      "A beginner order for Python: print, variables, input, if, logic, loops, strings, lists, functions, then one project. Ten free lessons you can run in the browser.",
    publishWeek: 42,
    cta: "Start the beginner course",
    ctaHref: "/learnpython",
  },
  {
    slug: "python-for-school-students-india",
    title: "Python for School Students in India: A Free Beginner Course",
    keyword: "Python for school students",
    intent: "informational",
    funnel: "mid",
    pillar: "for-students",
    description:
      "A free Python course for Class 6 and up in India: the same ideas school starts with, 500+ practice questions, and a compiler that runs on a phone. ₹0, no card.",
    publishWeek: 42,
    cta: "Learn Python free",
    ctaHref: "/learnpython",
  },
  {
    slug: "python-projects-for-beginners",
    title: "Python Projects for Beginners: Quiz, Calculator and More",
    keyword: "Python projects for beginners",
    intent: "informational",
    funnel: "mid",
    pillar: "for-students",
    description:
      "Five beginner Python projects that use only input, decisions, loops, lists and functions. How a correct Run marks one complete, including after you open the solution.",
    publishWeek: 42,
    cta: "Build a project",
    ctaHref: "/learnpython",
  },
  {
    slug: "is-python-hard-to-learn",
    title: "Is Python Hard to Learn? A Straight Answer for Beginners",
    keyword: "is Python hard to learn",
    intent: "informational",
    funnel: "top",
    pillar: "for-students",
    description:
      "Python is not hard as a first language if you take one idea at a time and run it. What usually feels hard, how long the basics take, and where to start free.",
    publishWeek: 42,
    cta: "Try the first lesson",
    ctaHref: "/learnpython",
  },
];

export function getPillar(id: BlogPillarId): BlogPillar {
  const pillar = BLOG_PILLARS.find((p) => p.id === id);
  if (!pillar) throw new Error(`Unknown pillar: ${id}`);
  return pillar;
}

export function postsByPillar(pillar: BlogPillarId | "all"): BlogPost[] {
  if (pillar === "all") return BLOG_POSTS;
  return BLOG_POSTS.filter((p) => p.pillar === pillar);
}

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function featuredPosts(): BlogPost[] {
  return BLOG_POSTS.filter((p) => p.featured);
}

export function scheduledPosts(): BlogPost[] {
  return BLOG_POSTS.filter((p) => p.publishWeek).sort(
    (a, b) => (a.publishWeek ?? 0) - (b.publishWeek ?? 0),
  );
}

export const FUNNEL_LABELS: Record<FunnelStage, string> = {
  top: "Awareness",
  mid: "Consideration",
  bottom: "Decision",
};

export const INTENT_LABELS: Record<SearchIntent, string> = {
  informational: "Guide",
  commercial: "Comparison",
  transactional: "How-to",
};
