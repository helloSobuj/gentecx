import { z } from "zod";

const jsonListField = z
  .string()
  .optional()
  .transform((val) =>
    (val ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
  );

export const serviceSchema = z.object({
  name: z.string().min(2, "Name is required"),
  slug: z.string().min(2, "Slug is required"),
  categoryId: z.string().uuid().optional().or(z.literal("")),
  description: z.string().optional().or(z.literal("")),
  features: jsonListField,
  icon: z.string().optional().or(z.literal("")),
  startingPrice: z.coerce.number().nonnegative().optional(),
  status: z.enum(["active", "inactive"]),
  seoTitle: z.string().optional().or(z.literal("")),
  seoDescription: z.string().optional().or(z.literal("")),
});
export type ServiceInput = z.infer<typeof serviceSchema>;

export const packageSchema = z.object({
  name: z.string().min(2, "Name is required"),
  slug: z.string().min(2, "Slug is required"),
  description: z.string().optional().or(z.literal("")),
  monthlyPrice: z.coerce.number().nonnegative(),
  setupFee: z.coerce.number().nonnegative().default(0),
  deliverables: jsonListField,
  duration: z.string().optional().or(z.literal("")),
  revisionPolicy: z.string().optional().or(z.literal("")),
  featured: z.coerce.boolean().default(false),
  status: z.enum(["active", "inactive"]),
});
export type PackageInput = z.infer<typeof packageSchema>;

export const teamMemberSchema = z.object({
  fullName: z.string().min(2, "Name is required"),
  designation: z.string().min(2, "Designation is required"),
  department: z.string().optional().or(z.literal("")),
  bio: z.string().optional().or(z.literal("")),
  experienceYears: z.coerce.number().nonnegative().optional(),
  skills: jsonListField,
  rating: z.coerce.number().min(0).max(5).optional(),
  featured: z.coerce.boolean().default(false),
  status: z.enum(["active", "inactive"]),
});
export type TeamMemberInput = z.infer<typeof teamMemberSchema>;

export const testimonialSchema = z.object({
  clientName: z.string().min(2, "Client name is required"),
  company: z.string().optional().or(z.literal("")),
  position: z.string().optional().or(z.literal("")),
  review: z.string().min(10, "Review must be at least 10 characters"),
  rating: z.coerce.number().min(1).max(5),
  projectService: z.string().optional().or(z.literal("")),
  featured: z.coerce.boolean().default(false),
  status: z.enum(["active", "inactive"]),
});
export type TestimonialInput = z.infer<typeof testimonialSchema>;

export const blogPostSchema = z.object({
  title: z.string().min(2, "Title is required"),
  slug: z.string().min(2, "Slug is required"),
  excerpt: z.string().optional().or(z.literal("")),
  content: z.string().min(20, "Content is required"),
  categoryId: z.string().uuid().optional().or(z.literal("")),
  status: z.enum(["draft", "published", "scheduled", "archived"]),
  seoTitle: z.string().optional().or(z.literal("")),
  seoDescription: z.string().optional().or(z.literal("")),
  featured: z.coerce.boolean().default(false),
});
export type BlogPostInput = z.infer<typeof blogPostSchema>;

export const caseStudySchema = z.object({
  clientName: z.string().min(2, "Client name is required"),
  industry: z.string().optional().or(z.literal("")),
  projectTitle: z.string().min(2, "Project title is required"),
  slug: z.string().min(2, "Slug is required"),
  challenge: z.string().optional().or(z.literal("")),
  strategy: z.string().optional().or(z.literal("")),
  solution: z.string().optional().or(z.literal("")),
  execution: z.string().optional().or(z.literal("")),
  results: z.string().optional().or(z.literal("")),
  servicesUsed: jsonListField,
  projectDuration: z.string().optional().or(z.literal("")),
  featured: z.coerce.boolean().default(false),
  status: z.enum(["draft", "published", "scheduled", "archived"]),
});
export type CaseStudyInput = z.infer<typeof caseStudySchema>;

export const jobSchema = z.object({
  title: z.string().min(2, "Title is required"),
  slug: z.string().min(2, "Slug is required"),
  department: z.string().min(2, "Department is required"),
  location: z.string().min(2, "Location is required"),
  employmentType: z.enum(["full_time", "part_time", "internship", "contract", "remote", "hybrid"]),
  experienceLevel: z.string().optional().or(z.literal("")),
  salaryMin: z.coerce.number().nonnegative().optional(),
  salaryMax: z.coerce.number().nonnegative().optional(),
  description: z.string().min(20, "Description is required"),
  responsibilities: jsonListField,
  requirements: jsonListField,
  skills: jsonListField,
  benefits: jsonListField,
  deadline: z.string().optional().or(z.literal("")),
  openings: z.coerce.number().int().positive().default(1),
  status: z.enum(["draft", "published", "closed"]),
});
export type JobInput = z.infer<typeof jobSchema>;

export const clientPackageAssignSchema = z.object({
  businessId: z.string().uuid(),
  packageId: z.string().uuid(),
  renewalDate: z.string().optional().or(z.literal("")),
});

export const invoiceSchema = z.object({
  businessId: z.string().uuid(),
  billingPeriodStart: z.string().optional().or(z.literal("")),
  billingPeriodEnd: z.string().optional().or(z.literal("")),
  dueDate: z.string().optional().or(z.literal("")),
  discount: z.coerce.number().nonnegative().default(0),
  tax: z.coerce.number().nonnegative().default(0),
  notes: z.string().optional().or(z.literal("")),
  items: z
    .array(
      z.object({
        description: z.string().min(1),
        quantity: z.coerce.number().positive(),
        unitPrice: z.coerce.number().nonnegative(),
      })
    )
    .min(1, "Add at least one line item"),
});
export type InvoiceInput = z.infer<typeof invoiceSchema>;

export const credentialSchema = z.object({
  businessId: z.string().uuid(),
  name: z.string().min(2, "Name is required"),
  platform: z.string().optional().or(z.literal("")),
  username: z.string().optional().or(z.literal("")),
  secret: z.string().min(1, "Secret value is required"),
  notes: z.string().optional().or(z.literal("")),
});
export type CredentialInput = z.infer<typeof credentialSchema>;
