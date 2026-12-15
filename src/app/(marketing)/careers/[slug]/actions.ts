"use server";

import { createClient } from "@/lib/supabase/server";
import { jobApplicationSchema, ACCEPTED_RESUME_TYPES, MAX_RESUME_SIZE_BYTES } from "@/lib/validations/careers";

export interface ApplyResult {
  success: boolean;
  error?: string;
}

export async function submitJobApplication(jobId: string, formData: FormData): Promise<ApplyResult> {
  if (!/^[0-9a-f-]{36}$/i.test(jobId)) return { success: false, error: "This job is no longer available." };
  const raw = {
    fullName: formData.get("fullName")?.toString() ?? "",
    email: formData.get("email")?.toString() ?? "",
    phone: formData.get("phone")?.toString() ?? "",
    currentLocation: formData.get("currentLocation")?.toString() ?? "",
    linkedinUrl: formData.get("linkedinUrl")?.toString() ?? "",
    portfolioUrl: formData.get("portfolioUrl")?.toString() ?? "",
    coverLetter: formData.get("coverLetter")?.toString() ?? "",
    expectedSalary: formData.get("expectedSalary")?.toString() || undefined,
    yearsExperience: formData.get("yearsExperience")?.toString() || undefined,
  };

  const parsed = jobApplicationSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid submission." };
  }

  const resume = formData.get("resume") as File | null;
  if (!resume || resume.size === 0) {
    return { success: false, error: "Please attach your resume/CV." };
  }
  if (!ACCEPTED_RESUME_TYPES.includes(resume.type)) {
    return { success: false, error: "Resume must be a PDF or Word document." };
  }
  if (resume.size > MAX_RESUME_SIZE_BYTES) {
    return { success: false, error: "Resume must be smaller than 10MB." };
  }

  const supabase = await createClient();

  const fileExt = (resume.name.split(".").pop() || "pdf").toLowerCase().replace(/[^a-z0-9]/g, "");
  const filePath = `${jobId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`;

  const { error: uploadError } = await supabase.storage.from("resumes").upload(filePath, resume, {
    contentType: resume.type,
    upsert: false,
  });

  if (uploadError) {
    console.error("resume upload failed", uploadError);
    return { success: false, error: "We couldn't upload your resume. Please try again." };
  }


  const { error: insertError } = await supabase.from("job_applications").insert({
    job_id: jobId,
    full_name: parsed.data.fullName,
    email: parsed.data.email,
    phone: parsed.data.phone,
    current_location: parsed.data.currentLocation,
    linkedin_url: parsed.data.linkedinUrl || null,
    portfolio_url: parsed.data.portfolioUrl || null,
    cover_letter: parsed.data.coverLetter || null,
    resume_url: filePath, // object path; admin page creates signed links
    expected_salary: parsed.data.expectedSalary ?? null,
    years_experience: parsed.data.yearsExperience ?? null,
  });

  if (insertError) {
    console.error("application insert failed", insertError);
    return { success: false, error: "We couldn't submit your application. Please try again." };
  }

  return { success: true };
}
