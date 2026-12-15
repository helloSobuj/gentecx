import { z } from "zod";

export const contactFormSchema = z.object({
  name: z.string().min(2, "Enter your name"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().optional().or(z.literal("")),
  company: z.string().optional().or(z.literal("")),
  serviceInterested: z.string().optional().or(z.literal("")),
  budget: z.string().optional().or(z.literal("")),
  message: z.string().min(10, "Tell us a little more (at least 10 characters)"),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;
