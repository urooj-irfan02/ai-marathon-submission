/**
 * Competition-wide configuration. Safe to import from both server and client
 * code — it must never contain secrets.
 */

export const COMPETITION = {
  name: "AI Marathon",
  title: "AI Image Creation & Prompt Engineering Competition",
  description:
    "Craft sharp prompts, generate striking images, and show the world how you think with AI.",
  /** Prefix used for submission reference IDs, e.g. AIM-S2-7K3Q9X */
  referencePrefix: "AIM",
} as const;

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
  slug: string;
  href: string;
  name: string;
  shortTitle: string;
  title: string;
  description: string;
  formIntro: string;
  cta: string;
  addLabel: string;
  minItems: number;
  cloudinaryFolder: string;
  itemCopy: (index: number) => ItemCopy;
}

const ITERATION_STEPS: ItemCopy[] = [
  {
    title: "Initial Prompt + Image",
    promptLabel: "Initial prompt",
    imageLabel: "Initial image",
    promptPlaceholder:
      "Write the prompt you used to generate your very first image…",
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
    slug: "segment-2",
    href: "/submit/segment-2",
    name: "Segment 2",
    shortTitle: "Prompt Engineering",
    title: "Segment 2 – Prompt Engineering",
    description:
      "Submit your scenario, prompts, and generated images. Participants will be judged primarily on prompt quality.",
    formIntro:
      "Describe your scenario, then add the prompt you wrote together with the image it generated. You can add as many prompt and image pairs as you like.",
    cta: "Submit for Segment 2",
    addLabel: "Add Another Prompt & Image",
    minItems: 1,
    cloudinaryFolder: "competition/segment-2",
    itemCopy: (index) => ({
      title: `Prompt ${index + 1} & Image ${index + 1}`,
      promptLabel: `Prompt ${index + 1}`,
      imageLabel: `Image ${index + 1}`,
      promptPlaceholder:
        index === 0
          ? "Paste the exact prompt you used to generate the image…"
          : "Paste the prompt you used for this additional image…",
    }),
  },
  3: {
    id: 3,
    slug: "segment-3",
    href: "/submit/segment-3",
    name: "Segment 3",
    shortTitle: "AI Image Creation & Iteration",
    title: "Segment 3 – AI Image Creation & Iteration",
    description:
      "Submit your scenario, prompts, and generated images, demonstrating at least three creative iterations or changes.",
    formIntro:
      "Describe your scenario, then walk us through your creative process. Show your initial image and at least two further modifications.",
    cta: "Submit for Segment 3",
    addLabel: "Add Another Iteration",
    minItems: 3,
    cloudinaryFolder: "competition/segment-3",
    itemCopy: (index) =>
      ITERATION_STEPS[index] ?? {
        title: `Iteration ${index + 1} + Image`,
        promptLabel: `Iteration ${index + 1} prompt`,
        imageLabel: `Iteration ${index + 1} image`,
        promptPlaceholder: "Write the prompt you used for this iteration…",
      },
  },
};

export function isSegmentId(value: unknown): value is SegmentId {
  return value === 2 || value === 3;
}

export function segmentFromNumber(value: unknown): SegmentConfig | null {
  const n = typeof value === "string" ? Number(value) : value;
  return isSegmentId(n) ? SEGMENTS[n] : null;
}
