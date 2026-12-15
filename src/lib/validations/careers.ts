import { z } from "zod";

export const jobApplicationSchema = z.object({
  fullName: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(6, "Enter a valid phone number"),
  currentLocation: z.string().min(2, "Enter your current location"),
  linkedinUrl: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  portfolioUrl: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  coverLetter: z.string().optional().or(z.literal("")),
  expectedSalary: z.coerce.number().nonnegative().optional(),
  yearsExperience: z.coerce.number().nonnegative().optional(),
});

export type JobApplicationInput = z.infer<typeof jobApplicationSchema>;

export const ACCEPTED_RESUME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
export const MAX_RESUME_SIZE_BYTES = 10 * 1024 * 1024; // 10MB, matches the bucket limit
