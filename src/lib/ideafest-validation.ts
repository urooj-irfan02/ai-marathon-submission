import { z } from "zod";
import {
  IDEAFEST_CATEGORIES,
  IDEAFEST_PAYMENT_METHODS,
  IDEAFEST_SDGS,
  PROMPT_FORGE_PROGRAMS,
} from "@/lib/config";
import { imageAssetSchema } from "@/lib/validation";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function requiredText(label: string, max: number, min = 1) {
  return z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);
}

function optionalUrl(label: string) {
  return z
    .string()
    .trim()
    .max(500, `${label} is too long`)
    .refine((value) => {
      if (!value) return true;
      try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    }, `${label} must be a valid http or https URL`);
}

export const ideafestMemberSchema = z.object({
  name: requiredText("Member name", 100, 2),
  studentId: requiredText("Member student ID", 50, 2),
  program: z.enum(PROMPT_FORGE_PROGRAMS, {
    error: "Select a degree program",
  }),
  semester: z.number().int().min(1).max(8),
});

export type IdeafestMember = z.output<typeof ideafestMemberSchema>;

export const ideafestRegistrationSchema = z.object({
  teamName: requiredText("Team name", 120, 2),
  leaderName: requiredText("Leader name", 100, 2),
  leaderEmail: z
    .string({ error: "Leader email is required" })
    .trim()
    .min(1, "Leader email is required")
    .max(254, "Email address is too long")
    .regex(EMAIL_RE, "Enter a valid email address"),
  leaderPhone: requiredText("WhatsApp / phone number", 30, 7),
  leaderStudentId: requiredText("Leader student ID", 50, 2),
  leaderProgram: z.enum(PROMPT_FORGE_PROGRAMS, {
    error: "Select a degree program",
  }),
  leaderSemester: z.number().int().min(1).max(8),
  leaderLinkedIn: optionalUrl("LinkedIn profile URL"),
  leaderGitHub: optionalUrl("GitHub profile URL"),
  members: z
    .array(ideafestMemberSchema)
    .min(1, "Add at least 1 additional member (teams must have 2 to 4 members)")
    .max(3, "Teams can have at most 4 members including the leader"),
  projectTitle: requiredText("Project title", 160, 3),
  projectCategory: z.enum(IDEAFEST_CATEGORIES, {
    error: "Please select a project category",
  }),
  projectSummary: requiredText("Project summary", 4000, 30),
  sdgs: z
    .array(z.enum(IDEAFEST_SDGS))
    .min(1, "Select at least 1 UN SDG")
    .max(3, "Select up to 3 UN SDGs"),
  videoUrl: optionalUrl("Project video URL"),
  paymentMethod: z.enum(IDEAFEST_PAYMENT_METHODS, {
    error: "Select a payment method",
  }),
  transactionId: requiredText("Transaction ID / reference number", 100, 4),
  senderName: z.string().trim().max(120, "Sender name is too long"),
  paymentScreenshot: imageAssetSchema,
});

export type IdeafestRegistrationInput = z.output<
  typeof ideafestRegistrationSchema
>;

export const ideafestStatusLookupSchema = z.object({
  referenceId: z
    .string({ error: "Reference ID is required" })
    .trim()
    .min(4, "Enter your Reference ID")
    .max(40, "Reference ID is invalid")
    .transform((v) => v.toUpperCase()),
  email: z
    .string({ error: "Email address is required" })
    .trim()
    .min(1, "Email address is required")
    .max(254, "Email address is too long")
    .regex(EMAIL_RE, "Enter a valid email address"),
});

export const ideafestSettingsSchema = z.object({
  registrationOpen: z.boolean(),
  popupEnabled: z.boolean(),
  paymentInstructions: requiredText("Payment instructions", 2500, 10),
});

export type IdeafestSettingsInput = z.output<typeof ideafestSettingsSchema>;

export const ideafestReviewSchema = z
  .object({
    id: z.string().uuid("Invalid registration ID"),
    status: z.enum(["pending", "approved", "rejected"]),
    adminNote: z.string().trim().max(600, "Note is too long"),
  })
  .superRefine((data, ctx) => {
    if (data.status === "rejected" && data.adminNote.trim().length < 3) {
      ctx.addIssue({
        code: "custom",
        path: ["adminNote"],
        message: "Add a short reason when rejecting a registration.",
      });
    }
  });
