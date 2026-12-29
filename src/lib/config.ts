/**
 * Site-wide configuration for the Indus University AI Computing Society.
 * Safe to import from both server and client code. Must never contain secrets.
 */

export const SOCIETY = {
  name: "AI Computing",
  fullName: "AI Computing Society",
  university: "Indus University",
  tagline: "AI & Technology Events at Indus University",
  description:
    "Official events hub of the AI Computing Society at Indus University, organizing AI hackathons, prompt engineering challenges, workshops, and creative technology competitions.",
  /** Prefix used for submission reference IDs, e.g. AIC-S2-7K3Q9X */
  referencePrefix: "AIC",
} as const;

/**
 * Legacy export kept so existing DB/submission helpers continue importing
 * `COMPETITION.referencePrefix` without breaking stored data.
 */
export const COMPETITION = {
  name: SOCIETY.name,
  title: `${SOCIETY.fullName} · ${SOCIETY.university}`,
  description: SOCIETY.description,
  referencePrefix: SOCIETY.referencePrefix,
} as const;

/** Global switch controlling whether AI Marathon submissions are open. */
export const SUBMISSIONS_OPEN = false;

export const IMAGE_RULES = {
  maxBytes: 10 * 1024 * 1024,
  maxLabel: "10 MB",
  mimeTypes: ["image/jpeg", "image/png", "image/webp"],
  /** Cloudinary `format` values we accept (also enforced by the signed upload). */
  formats: ["jpg", "jpeg", "png", "webp"],
  accept: "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp",
  label: "JPG, JPEG, PNG or WEBP",
} as const;

export const FIELD_LIMITS = {
  name: 100,
  email: 254,
  studentId: 50,
  scenario: 5000,
  prompt: 4000,
} as const;

/**
 * Hard ceiling on prompt/image pairs per submission. Participants can add as
 * many as they like in practice; this only exists to bound request size.
 */
export const MAX_ITEMS = 50;

export type SegmentId = 2 | 3;

export interface ItemCopy {
  title: string;
  promptLabel: string;
  imageLabel: string;
  promptPlaceholder: string;
  hint?: string;
}

export interface SegmentConfig {
  id: SegmentId;
  /** Display number shown under the AI Marathon event tab (1 or 2). */
  displayNumber: number;
  slug: string;
  href: string;
  name: string;
  shortTitle: string;
  title: string;
  description: string;
  formIntro: string;
  highlight: string;
  includes: string[];
  cta: string;
  addLabel: string;
  minItems: number;
  submissionsOpen: boolean;
  cloudinaryFolder: string;
  itemCopy: (index: number) => ItemCopy;
}

const ITERATION_STEPS: ItemCopy[] = [
  {
    title: "Initial Prompt + Image",
    promptLabel: "Initial prompt",
    imageLabel: "Initial image",
    promptPlaceholder:
      "Write the prompt you used to generate your very first image...",
    hint: "Your starting point: the first prompt and the image it produced.",
  },
  {
    title: "First Modification + Image",
    promptLabel: "First modification prompt",
    imageLabel: "First modification image",
    promptPlaceholder:
      "Write the modified prompt for this iteration. What did you change, and why?",
    hint: "Change something from the initial version and show the result.",
  },
  {
    title: "Second Modification + Image",
    promptLabel: "Second modification prompt",
    imageLabel: "Second modification image",
    promptPlaceholder:
      "Write the prompt for your second modification. How are you pushing the image further?",
    hint: "Iterate again. Each step should visibly build on the last.",
  },
];

export const SEGMENTS: Record<SegmentId, SegmentConfig> = {
  2: {
    id: 2,
    displayNumber: 1,
    slug: "segment-2",
    href: "/submit/segment-2",
    name: "Segment 1",
    shortTitle: "Prompt Engineering",
    title: "1. Prompt Engineering",
    description:
      "Submit your scenario, prompts, and generated images. Participants were judged primarily on prompt quality, structure, and precision.",
    formIntro:
      "Describe your scenario, then add the prompt you wrote together with the image it generated. You can add as many prompt and image pairs as you like.",
    highlight: "Judged primarily on prompt quality",
    includes: [
      "Scenario brief & objective",
      "Exact prompt and generated image pairs",
      "Multiple prompt variations allowed",
    ],
    cta: SUBMISSIONS_OPEN ? "Submit Entry" : "Submission Closed",
    addLabel: "Add Another Prompt & Image",
    minItems: 1,
    submissionsOpen: SUBMISSIONS_OPEN,
    cloudinaryFolder: "competition/segment-2",
    itemCopy: (index) => ({
      title: `Prompt ${index + 1} & Image ${index + 1}`,
      promptLabel: `Prompt ${index + 1}`,
      imageLabel: `Image ${index + 1}`,
      promptPlaceholder:
        index === 0
          ? "Paste the exact prompt you used to generate the image..."
          : "Paste the prompt you used for this additional image...",
    }),
  },
  3: {
    id: 3,
    displayNumber: 2,
    slug: "segment-3",
    href: "/submit/segment-3",
    name: "Segment 2",
    shortTitle: "AI Image Creation & Iteration",
    title: "2. AI Image Creation & Iteration",
    description:
      "Submit your scenario, prompts, and generated images demonstrating at least three creative iterations or refinements.",
    formIntro:
      "Describe your scenario, then walk us through your creative process. Show your initial image and at least two further modifications.",
    highlight: "Minimum of three creative iterations",
    includes: [
      "Scenario brief & creative direction",
      "Initial prompt + generated image",
      "First & second modification steps with outputs",
    ],
    cta: SUBMISSIONS_OPEN ? "Submit Entry" : "Submission Closed",
    addLabel: "Add Another Iteration",
    minItems: 3,
    submissionsOpen: SUBMISSIONS_OPEN,
    cloudinaryFolder: "competition/segment-3",
    itemCopy: (index) =>
      ITERATION_STEPS[index] ?? {
        title: `Iteration ${index + 1} + Image`,
        promptLabel: `Iteration ${index + 1} prompt`,
        imageLabel: `Iteration ${index + 1} image`,
        promptPlaceholder: "Write the prompt you used for this iteration...",
      },
  },
};

/* -------------------------------------------------------------------------- */
/*  Hackverse Configuration                                                   */
/* -------------------------------------------------------------------------- */

export type HackathonPhase = "closed" | "phase1" | "phase2";
export type PromptSlot = 1 | 2 | 3;

export const HACKATHON_DOMAINS = [
  "Healthcare & Wellbeing",
  "Education & EdTech",
  "Climate, Energy & Sustainability",
  "FinTech & Economic Inclusion",
  "Agriculture & Food Security",
  "Smart Cities & Civic Tech",
  "Cybersecurity, Safety & Trust",
  "Accessibility & Developer Productivity",
] as const;

export type HackathonDomain = (typeof HACKATHON_DOMAINS)[number];

export const PROMPT_FORGE_SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export type PromptForgeSemester = (typeof PROMPT_FORGE_SEMESTERS)[number];

export function formatSemesterLabel(semester: number): string {
  if (semester === 1) return "1st Semester";
  if (semester === 2) return "2nd Semester";
  if (semester === 3) return "3rd Semester";
  return `${semester}th Semester`;
}

export function formatSemesterShort(semester: number): string {
  if (semester === 1) return "1st Sem";
  if (semester === 2) return "2nd Sem";
  if (semester === 3) return "3rd Sem";
  return `${semester}th Sem`;
}

export const PROMPT_FORGE_PROGRAMS = [
  "BS Computer Science",
  "BS Software Engineering",
  "BS Artificial Intelligence",
  "BS Data Science",
  "BS Information Technology",
  "BS Cyber Security",
  "Other Computing Program",
] as const;

export type PromptForgeProgram = (typeof PROMPT_FORGE_PROGRAMS)[number];

export const PROMPT_FORGE_WORD_TARGET = {
  min: 300,
  max: 600,
  copyWarningPercent: 50,
} as const;

export const NSCT_RUBRIC = [
  {
    code: "C1",
    title: "Abstraction",
    marks: 20,
    description:
      "Define high-level system architecture, isolate components, and keep implementation noise clear of core boundaries.",
  },
  {
    code: "C2",
    title: "Problem Formulation",
    marks: 25,
    description:
      "State the core engineering problem, explicit inputs and outputs, known facts, unknowns, and past failures to verify.",
  },
  {
    code: "C3",
    title: "Design & Evaluation Strategy",
    marks: 25,
    description:
      "Address conflicting stakeholders and trade-offs, and demand evaluation metrics covering safety, compliance, and social impact.",
  },
  {
    code: "C4",
    title: "Tools, Constraints & Limits",
    marks: 20,
    description:
      "Specify realistic tools, tech stacks, budget, bandwidth, and security constraints along with their known limitations.",
  },
  {
    code: "C5",
    title: "Prompt Craft & Verifiability",
    marks: 10,
    description:
      "Assign clear roles and context, use structured output formatting, and avoid copying scenario text or adding vague buzzwords.",
  },
] as const;

export const HACKVERSE = {
  id: "hackverse",
  title: "Hackverse",
  category: "Hackathon",
  status: "closed" as const,
  statusLabel: "Closed",
  summary:
    "A completed campus competition at Indus University featuring a 3-hour solo AI Hackathon (two-phase build with locked problem statements) and Prompt Forge, an NSCT-aligned prompt engineering contest across 3 slots.",
  host: "AI Computing Society",
  location: "Indus University",
  segments: {
    aiHackathon: {
      title: "1. AI Hackathon",
      href: "/events/hackverse/ai-hackathon",
      duration: "3 Hours Total (1h Brainstorm + 2h Build)",
      format: "Solo Participation",
      description:
        "Work solo to solve a real-world problem powered by AI across one of 8 domains. Submit and lock your problem statement after Hour 1, then submit your finished project in Phase 2.",
    },
    promptForge: {
      title: "2. Prompt Forge",
      href: "/events/hackverse/prompt-forge",
      duration: "30 Minutes per Slot (3 Slots)",
      format: "1st to 8th Semesters (NSCT Guidelines)",
      description:
        "Write a structured, systems-level engineering prompt responding to the live slot scenario. No live AI output is required; your written prompt is graded against the NSCT C1 to C5 rubric.",
    },
  },
} as const;

/* -------------------------------------------------------------------------- */
/*  IDEAFEST 2027 Configuration                                               */
/* -------------------------------------------------------------------------- */

export const IDEAFEST_CATEGORIES = [
  "AI-Powered Application",
  "Web / Mobile Application",
  "Data Science & Machine Learning",
  "Software & Systems Solution",
  "Cybersecurity & IoT",
  "Other Computing Project",
] as const;

export const IDEAFEST_SDGS = [
  "SDG 1: No Poverty",
  "SDG 2: Zero Hunger",
  "SDG 3: Good Health and Well-being",
  "SDG 4: Quality Education",
  "SDG 5: Gender Equality",
  "SDG 6: Clean Water and Sanitation",
  "SDG 7: Affordable and Clean Energy",
  "SDG 8: Decent Work and Economic Growth",
  "SDG 9: Industry, Innovation and Infrastructure",
  "SDG 10: Reduced Inequalities",
  "SDG 11: Sustainable Cities and Communities",
  "SDG 12: Responsible Consumption and Production",
  "SDG 13: Climate Action",
  "SDG 16: Peace, Justice and Strong Institutions",
  "SDG 17: Partnerships for the Goals",
] as const;

export const IDEAFEST_PAYMENT_METHODS = [
  "Easypaisa",
  "JazzCash",
  "Bank Transfer",
  "Other",
] as const;

export const IDEAFEST_PAYMENT_DETAILS = {
  method: "Easypaisa",
  accountTitle: "Emaan",
  accountNumber: "03060049380",
  amount: "PKR 500 per group",
  qrImage: "/payment.png",
  defaultInstructions:
    "Send PKR 500 per group to Easypaisa account 03060049380 (Account Title: Emaan) or scan the QR code. Enter the Transaction ID below and upload a clear payment screenshot.",
} as const;

export const IDEAFEST_EVALUATION = [
  { criteria: "Problem Relevance", marks: 15 },
  { criteria: "Innovation and Creativity", marks: 15 },
  { criteria: "Technical Implementation", marks: 20 },
  { criteria: "Feasibility", marks: 15 },
  { criteria: "Social Impact and SDG Alignment", marks: 15 },
  { criteria: "Presentation and Video Quality", marks: 10 },
  { criteria: "Team Understanding and Q&A", marks: 10 },
] as const;

export const IDEAFEST = {
  id: "ideafest-2027",
  title: "IDEAFEST 2027",
  tagline: "From Classroom Projects to Real-World Impact",
  closingLine: "Don't just build a project. Build something that matters!",
  category: "Competition",
  status: "upcoming",
  statusLabel: "Registration Open",
  date: "Friday, 1 January 2027",
  time: "10:00 AM to 5:00 PM",
  venue: "University Auditorium, Indus University",
  organizer: "Computing AI Society",
  department: "Computing Department, FEST",
  participation: "All Computing Department students",
  teamSize: "2 to 4 members",
  feeLabel: "PKR 500 per group",
  feeAmount: 500,
  href: "/events/ideafest-2027",
  shortDescription:
    "IDEAFEST 2027 is a student innovation and project showcase competition organized by the Computing AI Society, Indus University. It provides students with an opportunity to present their completed projects and working prototypes that address real-world challenges through technology and innovation. Participants will demonstrate their ideas, technical implementation, feasibility, and potential social impact, including alignment with the UN Sustainable Development Goals (SDGs).",
  fullDescription:
    "IDEAFEST 2027 is an inter-semester innovation and project showcase competition designed to provide Computing Department students with a platform to transform their academic knowledge and classroom projects into meaningful real-world solutions. Participants present completed projects or working prototypes through a short video presentation (2 to 3 minutes), followed by an explanation of the problem being addressed, proposed solution, technical implementation, practical feasibility, and potential contribution towards the United Nations Sustainable Development Goals (SDGs).",
  highlights: [
    "Showcase of completed projects and working prototypes.",
    "AI-powered applications, software solutions, web/mobile applications, and innovative computing projects.",
    "Real-world problem-solving through technology.",
    "Short project videos (2 to 3 minutes) and live presentations.",
    "Evaluation by faculty members.",
    "Alignment with UN Sustainable Development Goals (SDGs).",
    "Recognition of outstanding student innovations.",
  ],
  awards: [
    { position: "1st Position", prize: "Cash Prize + Shield + Winner Certificate" },
    { position: "2nd Position", prize: "Cash Prize + Shield + Winner Certificate" },
    { position: "3rd Position", prize: "Cash Prize + Shield + Winner Certificate" },
    { position: "All Teams", prize: "Participation Certificates" },
  ],
} as const;

export interface SocietyEvent {
  id: string;
  title: string;
  category: "Hackathon" | "Workshop" | "Tech Talk" | "Competition";
  status: "closed" | "upcoming" | "open";
  statusLabel: string;
  summary: string;
  host: string;
  location: string;
  segmentIds: SegmentId[];
}

export const EVENTS: SocietyEvent[] = [
  {
    id: "ideafest-2027",
    title: IDEAFEST.title,
    category: "Competition",
    status: "upcoming",
    statusLabel: IDEAFEST.statusLabel,
    summary: IDEAFEST.shortDescription,
    host: IDEAFEST.organizer,
    location: IDEAFEST.venue,
    segmentIds: [],
  },
  {
    id: "hackverse",
    title: HACKVERSE.title,
    category: HACKVERSE.category,
    status: HACKVERSE.status,
    statusLabel: HACKVERSE.statusLabel,
    summary: HACKVERSE.summary,
    host: HACKVERSE.host,
    location: HACKVERSE.location,
    segmentIds: [],
  },
  {
    id: "ai-marathon",
    title: "AI Marathon",
    category: "Hackathon",
    status: "closed",
    statusLabel: "Submission Closed",
    summary:
      "A two-segment AI hackathon hosted by the AI Computing Society at Indus University, challenging students on prompt engineering and iterative AI image creation.",
    host: "AI Computing Society",
    location: "Indus University",
    segmentIds: [2, 3],
  },
];

export function isSegmentId(value: unknown): value is SegmentId {
  return value === 2 || value === 3;
}

export function segmentFromNumber(value: unknown): SegmentConfig | null {
  const n = typeof value === "string" ? Number(value) : value;
  return isSegmentId(n) ? SEGMENTS[n] : null;
}

export function isHackathonPhase(value: unknown): value is HackathonPhase {
  return value === "closed" || value === "phase1" || value === "phase2";
}

export function isPromptSlot(value: unknown): value is PromptSlot {
  return value === 1 || value === 2 || value === 3;
}
