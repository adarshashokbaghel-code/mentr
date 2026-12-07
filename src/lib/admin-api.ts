export type AdminStats = {
  generatedAt: string;
  users: {
    total: number;
    parents: number;
    faculty: number;
    verified: number;
    facultyLive: number;
    parentsComplete: number;
    newLast7Days: number;
    activeLast30Days: number;
    premiumActive?: number;
    premiumEver?: number;
  };
  registrations: {
    timeseries: {
      date: string;
      total: number;
      parents: number;
      faculty: number;
    }[];
    bySource: {
      key: string;
      label: string;
      kind: string;
      slug: string;
      total: number;
      parents: number;
      faculty: number;
    }[];
  };
  requirements: {
    total: number;
    open: number;
    closed: number;
    expired: number;
    totalInterests: number;
    avgInterestsPerPost: number;
    topSubjects: { subject: string; count: number }[];
  };
  engagement: {
    profileViews: number;
    teachersViewed: number;
    otpSessions24h: number;
  };
  supply: {
    facultyByCity: { city: string; count: number }[];
    topSubjects: { subject: string; count: number }[];
  };
};

const BACKEND_PORT = process.env.NEXT_PUBLIC_BACKEND_PORT || "5000";

/** In local dev, call Express directly — Next's rewrite proxy can drop long POSTs (email send). */
function adminApiOrigin(): string {
  if (typeof window === "undefined") return "";
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1") {
    return `http://${host}:${BACKEND_PORT}`;
  }
  return "";
}

function adminUrl(path: string, key: string): string {
  const sep = path.includes("?") ? "&" : "?";
  return `${adminApiOrigin()}${path}${sep}key=${encodeURIComponent(key)}`;
}

export async function fetchAdminStats(key: string): Promise<AdminStats> {
  const res = await fetch(adminUrl("/api/admin/stats", key), { cache: "no-store" });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      (body as { error?: string }).error || `Request failed (${res.status})`,
    );
  }
  return res.json() as Promise<AdminStats>;
}

function adminFetch<T>(key: string, path: string, init?: RequestInit): Promise<T> {
  return fetch(adminUrl(path, key), {
    cache: "no-store",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  }).then(async (res) => {
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(
        (body as { error?: string }).error || `Request failed (${res.status})`,
      );
    }
    return res.json() as Promise<T>;
  });
}

export type AdminUserRow = {
  id: string;
  email: string;
  name: string;
  role: string;
  profileComplete: boolean;
  emailVerified: boolean;
  premiumActive?: boolean;
  city: string;
  area: string;
  country: string;
  phone?: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  referralUrl?: string;
  registrationSource?: string;
  acquisitionSlug?: string;
  acquisitionKind?: string;
  faculty?: {
    designation: string;
    bio: string;
    subjects: string[];
    levels: string[];
    languages: string[];
    qualification: string;
    experienceYears: number;
    teachingModes: string[];
    hourlyRate?: number;
    workplace?: string;
    gender?: string;
    certifications: string[];
    achievements: string[];
    timezone: string;
    availabilitySlots: number;
  };
  parent?: {
    phoneNumber: string;
    area?: string;
    country: string;
    city: string;
  };
};

export type MessengerTemplateMeta = {
  id: string;
  label: string;
  description: string;
  audience: "faculty" | "parent";
  requiresCoupon?: boolean;
};

export type MessengerPreview = {
  subject: string;
  html: string;
  text: string;
};

export type MessengerSendResult = {
  sent: number;
  failed: number;
  results: {
    userId: string;
    email: string;
    ok: boolean;
    error?: string;
    referralUrl?: string;
  }[];
};

export function searchAdminUsers(
  key: string,
  q: string,
  role?: "faculty" | "parent",
) {
  const params = new URLSearchParams({ q, limit: "5000" });
  if (role) params.set("role", role);
  return adminFetch<{ users: AdminUserRow[] }>(
    key,
    `/api/admin/users/search?${params.toString()}`,
  );
}

export function fetchAdminUsers(key: string, q = "") {
  return adminFetch<{ users: AdminUserRow[]; total: number }>(
    key,
    `/api/admin/users?q=${encodeURIComponent(q)}&limit=5000`,
  );
}

export function deleteAdminUser(key: string, userId: string, adminPass: string) {
  return adminFetch<{
    id: string;
    email: string;
    role: string;
    deleted: Record<string, number | boolean>;
  }>(key, `/api/admin/users/${encodeURIComponent(userId)}`, {
    method: "DELETE",
    body: JSON.stringify({ adminPass }),
  });
}

export function updateAdminUser(
  key: string,
  userId: string,
  adminPass: string,
  body: {
    name?: string;
    email?: string;
    phone?: string;
    city?: string;
    area?: string;
    country?: string;
    emailVerified?: boolean;
    profileCompleted?: boolean;
  },
) {
  return adminFetch<{ user: AdminUserRow }>(
    key,
    `/api/admin/users/${encodeURIComponent(userId)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ ...body, adminPass }),
    },
  );
}

export type AdminRequirementRow = {
  id: string;
  subject: string;
  classLevel: string;
  city: string;
  area: string;
  status: string;
  interestCount: number;
  parentEmail: string;
  details: string;
  expiresAt: string;
  createdAt: string;
};

export function fetchAdminRequirements(key: string) {
  return adminFetch<{ posts: AdminRequirementRow[]; total: number }>(
    key,
    "/api/admin/requirements?limit=500",
  );
}

export type AdminDemoRequestRow = {
  id: string;
  teacherId: string;
  teacherName: string;
  teacherEmail: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  parentCity: string;
  subject: string;
  classLevel: string;
  board: string;
  preferredDate: string;
  preferredTime: string;
  note: string;
  status: string;
  tutorNote: string;
  respondedAt?: string;
  createdAt: string;
};

export function fetchAdminDemoRequests(key: string) {
  return adminFetch<{
    requests: AdminDemoRequestRow[];
    total: number;
  }>(key, "/api/admin/demo-requests?limit=500");
}

export function closeAdminRequirement(
  key: string,
  postId: string,
  adminPass: string,
) {
  return adminFetch<{ id: string; status: "closed"; message: string }>(
    key,
    `/api/admin/requirements/${encodeURIComponent(postId)}/close`,
    {
      method: "POST",
      body: JSON.stringify({ adminPass }),
    },
  );
}

export type AdminProfileViewRow = {
  id: string;
  teacherName: string;
  teacherEmail: string;
  viewerName: string;
  viewerEmail: string;
  viewerArea?: string;
  count: number;
  lastViewedAt: string;
};

export type AdminOtpRow = {
  id: string;
  email: string;
  purpose: string;
  role: string;
  consumed: boolean;
  attempts: number;
  createdAt: string;
};

export function fetchAdminProfileViews(key: string) {
  return adminFetch<{ views: AdminProfileViewRow[]; total: number }>(
    key,
    "/api/admin/engagement/profile-views?limit=500",
  );
}

export function fetchAdminOtpActivity(key: string) {
  return adminFetch<{ sessions: AdminOtpRow[]; total: number }>(
    key,
    "/api/admin/engagement/otp?limit=150",
  );
}

export type AdminInteractionRow = {
  id: string;
  name: string;
  email: string;
  city: string;
  country: string;
  role: string;
  feedbackType: string;
  feedback: string;
  featureTitle?: string;
  featureDescription?: string;
  rating: number;
  review?: string;
  page: string;
  createdAt: string;
};

export type AdminInteractionsPayload = {
  rows: AdminInteractionRow[];
  total: number;
  averageRating: number;
  byType: Record<string, number>;
  fiveStars: number;
  featureRequests: number;
};

export function fetchAdminInteractions(key: string) {
  return adminFetch<AdminInteractionsPayload>(
    key,
    "/api/admin/interactions?limit=400",
  );
}

export type MarketingSignup = {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
  profileCompleted: boolean;
  connections: number;
  lastLoginAt?: string;
};

export type MarketingPageRow = {
  slug: string;
  kind: "blog" | "page" | "social" | "ads";
  views: number;
  uniqueViews: number;
  redirects: number;
  uniqueRedirects: number;
  lastViewedAt?: string;
  lastRedirectAt?: string;
  signups: number;
  parentSignups: number;
  facultySignups: number;
  profilesCompleted: number;
  usersWithConnections: number;
  totalConnections: number;
  recentSignups: MarketingSignup[];
};

export type MarketingDayPoint = {
  date: string;
  blog: number;
  social: number;
  page: number;
  other: number;
  total: number;
};

export type MarketingSourceSlice = {
  key: string;
  label: string;
  kind: "blog" | "page" | "social" | "ads" | "other";
  signups: number;
  parents: number;
  faculty: number;
  profilesCompleted: number;
  withConnections: number;
};

export type MarketingTrackedLink = {
  id: string;
  channel: "instagram" | "linkedin";
  slug: string;
  label: string;
  path: string;
  note?: string;
  createdAt: string;
  url: string;
  signups: number;
  parentSignups: number;
  facultySignups: number;
  profilesCompleted: number;
  usersWithConnections: number;
  totalConnections: number;
  recentSignups: MarketingSignup[];
};

export type MarketingOverview = {
  generatedAt: string;
  totals: {
    views: number;
    uniqueViews: number;
    redirects: number;
    uniqueRedirects: number;
    signups: number;
    parentSignups: number;
    facultySignups: number;
    pagesTracked: number;
    profilesCompleted: number;
    usersWithConnections: number;
  };
  rows: MarketingPageRow[];
  socials: MarketingPageRow[];
  links: MarketingTrackedLink[];
  timeseries: MarketingDayPoint[];
  sources: MarketingSourceSlice[];
};

export function fetchAdminMarketing(key: string) {
  return adminFetch<MarketingOverview>(key, "/api/admin/marketing");
}

export function createAdminMarketingLink(
  key: string,
  payload: {
    channel: "instagram" | "linkedin";
    label: string;
    path?: string;
    slug?: string;
    note?: string;
    adminPass: string;
  },
) {
  return adminFetch<{
    link: Pick<
      MarketingTrackedLink,
      "id" | "channel" | "slug" | "label" | "path" | "note" | "createdAt" | "url"
    >;
  }>(key, "/api/admin/marketing/links", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function deleteAdminMarketingLink(
  key: string,
  id: string,
  adminPass: string,
) {
  return adminFetch<{ ok: boolean }>(
    key,
    `/api/admin/marketing/links/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      body: JSON.stringify({ adminPass }),
    },
  );
}

export type FeaturedAdminTeacher = {
  id: string;
  name: string;
  email: string;
  subjects: string[];
  area: string;
  city: string;
  imageUrl: string;
  verified: boolean;
  premium?: boolean;
  hourlyRate: number | null;
  profileComplete: boolean;
};

export type FeaturedTutorsState = {
  ids: string[];
  selected: FeaturedAdminTeacher[];
  /** Active Premium mentors — pinned first on the homepage featured strip. */
  premiumAuto?: FeaturedAdminTeacher[];
  max: number;
};

export function fetchAdminFeaturedTutors(key: string) {
  return adminFetch<FeaturedTutorsState>(key, "/api/admin/featured-tutors");
}

export function searchAdminFeaturedTutors(key: string, q: string) {
  return adminFetch<{ teachers: FeaturedAdminTeacher[] }>(
    key,
    `/api/admin/featured-tutors/search?q=${encodeURIComponent(q)}`,
  );
}

export function saveAdminFeaturedTutors(
  key: string,
  ids: string[],
  adminPass: string,
) {
  return adminFetch<FeaturedTutorsState>(key, "/api/admin/featured-tutors", {
    method: "PUT",
    body: JSON.stringify({ ids, adminPass }),
  });
}

export function fetchMessengerTemplates(key: string) {
  return adminFetch<{ templates: MessengerTemplateMeta[] }>(
    key,
    "/api/admin/messenger/templates",
  );
}

export type MessengerWelcomeSettings = {
  autoWelcomeMentor: boolean;
  autoWelcomeParent: boolean;
  mentorIntro: string;
  parentIntro: string;
  mentorSubject: string;
  parentSubject: string;
  mentorWelcomeCouponCode: string;
};

export function fetchMessengerWelcomeSettings(key: string) {
  return adminFetch<{ settings: MessengerWelcomeSettings }>(
    key,
    "/api/admin/messenger/welcome-settings",
  );
}

export function saveMessengerWelcomeSettings(
  key: string,
  settings: Partial<MessengerWelcomeSettings>,
  adminPass: string,
) {
  return adminFetch<{ settings: MessengerWelcomeSettings }>(
    key,
    "/api/admin/messenger/welcome-settings",
    {
      method: "PUT",
      body: JSON.stringify({ ...settings, adminPass }),
    },
  );
}

export function previewMessengerEmail(
  key: string,
  payload: {
    templateId: string;
    name?: string;
    referralUrl?: string;
    role?: "faculty" | "parent";
    couponCode?: string;
  },
) {
  return adminFetch<MessengerPreview>(key, "/api/admin/messenger/preview", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function sendMessengerEmails(
  key: string,
  payload: {
    templateId: string;
    userIds: string[];
    adminPass: string;
    couponCode?: string;
  },
) {
  return adminFetch<MessengerSendResult>(key, "/api/admin/messenger/send", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export type AdminLearnTrackId = "class-3-5" | "class-6-8" | "class-9-12";

export type AdminLearnEnrollmentRow = {
  userId: string;
  email: string;
  name: string;
  phone?: string;
  city?: string;
  courseId: string;
  courseName: string;
  tagline?: string;
  track?: string;
  receiptNumber: string;
  enrolledAt: string;
  expiry: string;
  purchase?: {
    listPriceInr: number;
    subtotalInr: number;
    taxInr: number;
    discountInr: number;
    totalInr: number;
    currency: string;
    paymentMethod: string;
  };
  totalInr: number;
  paymentMethod: string;
  registrationSource?: string;
  acquisitionSlug?: string;
  lastLoginAt?: string;
  progress: {
    modulesCompleted: number;
    videosWatched?: number;
    quizzesCompleted?: number;
    buildsCompleted?: number;
    potdCorrect?: number;
    potdAttempted?: number;
    practiceCorrect?: number;
    practiceAttempted?: number;
    xp: number;
    streakDays: number;
    currentModuleId: string | null;
    lastActivityAt?: string | null;
    lastCheckInDay?: string | null;
  };
};

export type AdminLearnEnrollmentDetail = {
  userId: string;
  email: string;
  name: string;
  phone: string;
  city: string;
  country: string;
  lastLoginAt: string | null;
  registrationSource?: string;
  acquisitionSlug?: string;
  enrolledAt: string;
  receiptNumber: string;
  courseName: string;
  purchase: AdminLearnEnrollmentRow["purchase"];
  progress: {
    xp: number;
    streakDays: number;
    currentModuleId: string | null;
    lastActivityAt: string | null;
    lastCheckInDay: string | null;
    modulesCompleted: string[];
    videosWatched: string[];
    quizzesCompleted: string[];
    buildsCompleted: string[];
    buildsFirstTry: string[];
    potdCorrect: number;
    potdAttempted: number;
    practiceCorrect: number;
    practiceAttempted: number;
    streakBonusesClaimed: number[];
  };
  recentPotd: {
    dateKey: string;
    correct: boolean;
    potdId: string;
    attemptedAt: string;
  }[];
};

export type AdminLearnTrackResponse = {
  track: AdminLearnTrackId;
  label: string;
  unlocked: boolean;
  course: {
    courseId: string;
    courseName: string;
    tagline: string;
    modules: number;
    listPriceInr: number;
  } | null;
  totals: {
    enrolled: number;
    newLast7Days: number;
    newLast30Days: number;
  };
  trend: { date: string; count: number }[];
  enrollments: AdminLearnEnrollmentRow[];
};

export function fetchAdminLearnTrack(key: string, track: AdminLearnTrackId) {
  return adminFetch<AdminLearnTrackResponse>(
    key,
    `/api/admin/learn/${encodeURIComponent(track)}`,
  );
}

export function fetchAdminLearnEnrollmentDetail(
  key: string,
  track: AdminLearnTrackId,
  userId: string,
) {
  return adminFetch<AdminLearnEnrollmentDetail>(
    key,
    `/api/admin/learn/${encodeURIComponent(track)}/user/${encodeURIComponent(userId)}`,
  );
}

/* ── Learn Python ─────────────────────────────────────────────── */

export type AdminLearnPythonSummary = {
  firstVisitAt: string | null;
  lastVisitAt: string | null;
  xp: number;
  level: number;
  levelTitle: string;
  band: string;
  streakDays: number;
  bestStreak: number;
  daysActive: number;
  lessonsCompleted: number;
  lessonsUnlocked: number;
  videosWatched: number;
  achievements: number;
  projectsCompleted: number;
  certificateId: string | null;
  counts: {
    logins: number;
    practiceEasy: number;
    practiceMedium: number;
    practiceHard: number;
    videos: number;
    examples: number;
    lessonQuestions: number;
    quickChecks: number;
  };
};

export type AdminLearnPythonRow = AdminLearnPythonSummary & {
  userId: string;
  email: string;
  role: "parent" | "faculty";
  name: string;
  phone: string;
  city: string;
  country: string;
};

export type AdminLearnPythonResponse = {
  totals: {
    learners: number;
    parents: number;
    tutors: number;
    newLast7Days: number;
    activeLast7Days: number;
    totalXp: number;
  };
  trend: { date: string; count: number }[];
  rows: AdminLearnPythonRow[];
};

export type AdminLearnPythonDetail = AdminLearnPythonRow & {
  lastLoginAt: string | null;
  days: string[];
  videos: string[];
  projects: {
    id: string;
    title: string;
    status: "not-started" | "in-progress" | "completed" | "solution-viewed";
    completedAt: string | null;
    solutionViewedAt: string | null;
    hintsUsed: number;
  }[];
  certificateIssuedAt: string | null;
  lessons: {
    slug: string;
    number: number;
    title: string;
    available: boolean;
    unlocked: boolean;
    notesDone: boolean;
    examplesDone: boolean;
    completedAt: string | null;
    bestScore: number | null;
    total: number | null;
    stars: number;
  }[];
  achievementList: { id: string; title: string; at: string }[];
  recentAwards: { key: string; xp: number; at: string }[];
};

export function fetchAdminLearnPython(key: string) {
  return adminFetch<AdminLearnPythonResponse>(key, "/api/admin/learnpython");
}

/* ── Loop (Developer Pro) ─────────────────────────────────────── */

export type AdminLoopRow = {
  userId: string;
  email: string;
  role: "parent" | "faculty";
  name: string;
  phone: string;
  city: string;
  country: string;
  joinedFromLoop: boolean;
  acquisitionSlug: string | null;
  firstVisitAt: string | null;
  lastVisitAt: string | null;
  lastLoginAt: string | null;
  daysActive: number;
  dsaSolved: number;
  aptitudeSolved: number;
  dsaAttempts: number;
  aptitudeAttempts: number;
  visits: number;
  recentAttempts: {
    kind: string;
    slug: string;
    title: string;
    solved: boolean;
    lang: string | null;
    at: string | null;
  }[];
};

export type AdminLoopResponse = {
  totals: {
    users: number;
    joinedFromLoop: number;
    activeLast7Days: number;
    newLast7Days: number;
    dsaSolves: number;
    aptitudeSolves: number;
    totalAttempts: number;
  };
  trends: {
    joins: { date: string; count: number }[];
    activity: { date: string; count: number }[];
    solves: { date: string; count: number }[];
  };
  topProblems: { id: string; title: string; kind: string; solves: number; attempts: number }[];
  rows: AdminLoopRow[];
};

export type AdminLoopDetail = {
  userId: string;
  email: string;
  role: "parent" | "faculty";
  name: string;
  phone: string;
  city: string;
  country: string;
  joinedFromLoop: boolean;
  acquisitionSlug: string | null;
  registrationSource: string | null;
  lastLoginAt: string | null;
  firstVisitAt: string | null;
  lastVisitAt: string | null;
  days: string[];
  counts: {
    visits: number;
    dsaAttempts: number;
    dsaSolved: number;
    aptitudeAttempts: number;
    aptitudeSolved: number;
  };
  dsaSolved: string[];
  aptitudeSolved: string[];
  attempts: {
    kind: string;
    slug: string;
    title: string;
    solved: boolean;
    lang: string | null;
    passed: number | null;
    total: number | null;
    selectedIndex: number | null;
    categoryId: string | null;
    difficulty: string | null;
    at: string | null;
  }[];
};

export function fetchAdminLoop(key: string) {
  return adminFetch<AdminLoopResponse>(key, "/api/admin/loop");
}

export function fetchAdminLoopDetail(key: string, userId: string) {
  return adminFetch<AdminLoopDetail>(
    key,
    `/api/admin/loop/user/${encodeURIComponent(userId)}`,
  );
}

export type AdminPythonCompilerResponse = {
  trackingSince: string | null;
  note: string;
  totals: {
    runs: number;
    ok: number;
    failed: number;
    timeouts: number;
    signedIn: number;
    anonymous: number;
    stopped: number;
    loadFailed: number;
    remote: number;
  };
  week: {
    runs: number;
    previousRuns: number;
    ok: number;
    previousOk: number;
    openRuns: number;
    previousOpenRuns: number;
  };
  surfaces: { id: string; label: string; runs: number; failed: number }[];
  projects: { id: string; title: string; runs: number; passed: number; failed: number }[];
  errors: { type: string; count: number; sample: string }[];
  recentFailures: {
    at: string;
    surface: string;
    projectId: string | null;
    status: string;
    errorType: string;
    errorMessage: string;
    line: number | null;
    durationMs: number;
  }[];
  trend: { date: string; runs: number; ok: number }[];
};

export function fetchAdminPythonCompiler(key: string) {
  return adminFetch<AdminPythonCompilerResponse>(key, "/api/admin/python-compiler");
}

export function fetchAdminLearnPythonDetail(key: string, userId: string) {
  return adminFetch<AdminLearnPythonDetail>(
    key,
    `/api/admin/learnpython/user/${encodeURIComponent(userId)}`,
  );
}

/* ── Snap & Grade ─────────────────────────────────────────────── */

export type SnapGradeAdminQuestion = {
  id: string;
  board: string;
  classLevel: number;
  subject: string;
  chapterNumber: number;
  chapterName: string;
  exercise: string;
  questionNumber: string;
  questionText: string;
  referenceNotes: string;
  maxMarks: number;
  rubric: {
    id: string;
    label: string;
    marks: number;
    criteria: string;
  }[];
  markingSchemeNotes: string;
  weightSource: "practice_cbse" | "admin_curated" | "official_sqp";
  adminLocked: boolean;
  creditsCost: number;
  active: boolean;
  sortOrder: number;
  updatedAt: string;
};

export function fetchSnapGradeAdmin(key: string) {
  return adminFetch<{
    questions: SnapGradeAdminQuestion[];
    evalCount: number;
  }>(key, "/api/admin/snap-grade/questions");
}

export type SnapGradeAdminEvaluation = {
  id: string;
  marksAwarded: number;
  maxMarks: number;
  creditsDeducted: number;
  overallFeedback: string;
  imageUrl: string;
  model: string;
  createdAt: string;
  userEmail: string;
  userRole: string;
  classLevel: number | null;
  chapterNumber: number | null;
  exercise: string | null;
  questionLabel: string;
};

export function fetchSnapGradeEvaluations(key: string, limit = 50) {
  return adminFetch<{ evaluations: SnapGradeAdminEvaluation[] }>(
    key,
    `/api/admin/snap-grade/evaluations?limit=${limit}`,
  );
}

export function updateSnapGradeQuestion(
  key: string,
  id: string,
  adminPass: string,
  body: {
    rubric?: SnapGradeAdminQuestion["rubric"];
    markingSchemeNotes?: string;
    referenceNotes?: string;
    questionText?: string;
    creditsCost?: number;
    active?: boolean;
    adminLocked?: boolean;
  },
) {
  return adminFetch<{ message: string }>(
    key,
    `/api/admin/snap-grade/questions/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify({ ...body, adminPass }),
    },
  );
}

/* ------------------------------ premium mentors ------------------------------ */

export type AdminPremiumMentorRow = {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  city: string | null;
  area: string | null;
  status: "pending" | "verified" | "none" | "expired";
  screenshotUrl: string | null;
  submittedAt: string | null;
  verifiedAt: string | null;
  premiumActive?: boolean;
  source?: "razorpay" | "screenshot" | "none";
  expiresAt?: string | null;
  months?: number | null;
  amountInr?: number | null;
  revenueInr?: number | null;
  paidCount?: number;
  receiptNumber?: string | null;
  razorpayPaymentId?: string | null;
  totalReveals?: number;
  revealsToday?: number;
  dailyRevealLimit?: number;
  revealsUsedToday?: number;
  revealsRemainingToday?: number;
  revealBonusCredits?: number;
  unlimitedReveals?: boolean;
};

export type AdminPremiumMentorStats = {
  activePremium: number;
  expired: number;
  pendingScreenshot: number;
  razorpayConversions: number;
  totalRevenueInr: number;
  revenue7dInr: number;
  revenue30dInr: number;
  conversions7d: number;
  conversions30d: number;
  totalRevealsAllTime: number;
  revealsToday: number;
};

export function fetchAdminPremiumMentors(key: string) {
  return adminFetch<{
    mentors: AdminPremiumMentorRow[];
    stats?: AdminPremiumMentorStats;
  }>(key, "/api/admin/premium-mentors");
}

export type PremiumCheckoutStage =
  | "opened"
  | "pay_clicked"
  | "dismissed"
  | "failed"
  | "paid";

export type AdminPremiumCheckoutLead = {
  userId: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  role: string;
  opens: number;
  payClicks: number;
  furthestStage: PremiumCheckoutStage;
  lastEvent: PremiumCheckoutStage;
  firstSeenAt: string;
  lastSeenAt: string;
  lastMonths: number | null;
  lastCurrency: string | null;
  lastSource: string | null;
  paid: boolean;
};

export function fetchAdminPremiumCheckoutLeads(key: string, days = 30) {
  return adminFetch<{
    leads: AdminPremiumCheckoutLead[];
    stats: {
      users: number;
      opened: number;
      payClicked: number;
      paid: number;
      abandoned: number;
    };
  }>(key, `/api/admin/premium-checkout-leads?days=${days}`);
}

export type AdminPremiumRevealPerson = {
  id: string;
  name: string;
  initials: string;
  email: string | null;
  imageUrl: string | null;
  phone?: string | null;
  city?: string | null;
  area?: string | null;
  premiumType?: string | null;
};

export type AdminPremiumRevealRow = {
  id: string;
  revealedAt: string | null;
  hasPosted: boolean;
  openPostsAtReveal: number;
  mentor: AdminPremiumRevealPerson;
  parent: AdminPremiumRevealPerson;
};

export type AdminPremiumRevealStats = {
  total: number;
  today: number;
  uniqueMentors: number;
  uniqueParents: number;
  returned: number;
};

export function fetchAdminPremiumReveals(
  key: string,
  opts?: { q?: string; limit?: number },
) {
  const params = new URLSearchParams();
  if (opts?.q) params.set("q", opts.q);
  if (opts?.limit) params.set("limit", String(opts.limit));
  const qs = params.toString();
  return adminFetch<{
    reveals: AdminPremiumRevealRow[];
    stats: AdminPremiumRevealStats;
  }>(key, `/api/admin/premium-reveals${qs ? `?${qs}` : ""}`);
}

export type AdminCouponStatus =
  | "active"
  | "inactive"
  | "scheduled"
  | "expired"
  | "exhausted";

export type AdminCoupon = {
  id: string;
  code: string;
  discountInr: number;
  description: string;
  active: boolean;
  status: AdminCouponStatus;
  validFrom: string;
  validUntil: string;
  planMonths: number[];
  maxRedemptions: number | null;
  perUserLimit: number;
  createdAt: string;
  stats: {
    entries: number;
    uniqueUsers: number;
    applied: number;
    rejected: number;
    redemptions: number;
    discountGivenInr: number;
    revenueInr: number;
  };
};

export type AdminCouponUsageEvent = {
  id: string;
  userId: string;
  email: string;
  name: string;
  event: "applied" | "rejected" | "redeemed";
  reason: string | null;
  months: number | null;
  planPayInr: number | null;
  discountInr: number | null;
  finalInr: number | null;
  orderId: string | null;
  paymentId: string | null;
  createdAt: string;
};

export type AdminCouponInput = {
  code: string;
  discountInr: number;
  planMonths: number[];
  validFrom?: string;
  validUntil?: string;
  maxRedemptions?: number | null;
  perUserLimit?: number;
  description?: string;
  active?: boolean;
};

export type AdminCouponPatch = Partial<
  Pick<
    AdminCouponInput,
    "active" | "description" | "validUntil" | "maxRedemptions" | "perUserLimit"
  >
>;

export function fetchAdminCoupons(key: string) {
  return adminFetch<{ coupons: AdminCoupon[] }>(key, "/api/admin/coupons");
}

export function createAdminCoupon(
  key: string,
  body: AdminCouponInput,
  adminPass: string,
) {
  return adminFetch<{ coupon: AdminCoupon }>(key, "/api/admin/coupons", {
    method: "POST",
    body: JSON.stringify({ ...body, adminPass }),
  });
}

export function updateAdminCoupon(
  key: string,
  id: string,
  body: AdminCouponPatch,
  adminPass: string,
) {
  return adminFetch<{ coupon: AdminCoupon }>(
    key,
    `/api/admin/coupons/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ ...body, adminPass }),
    },
  );
}

export function fetchAdminCouponUsage(key: string, id: string) {
  return adminFetch<{ code: string; events: AdminCouponUsageEvent[] }>(
    key,
    `/api/admin/coupons/${encodeURIComponent(id)}/usage`,
  );
}
