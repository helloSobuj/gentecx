import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Briefcase, Calendar, MapPin, Users } from "lucide-react";
import { getJobBySlug } from "@/lib/data/public";
import { formatDate } from "@/lib/utils";
import { JobApplicationForm } from "./job-application-form";

const employmentLabels: Record<string, string> = {
  full_time: "Full Time",
  part_time: "Part Time",
  internship: "Internship",
  contract: "Contract",
  remote: "Remote",
  hybrid: "Hybrid",
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) return {};
  return { title: job.title, description: job.description };
}

export default async function JobDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) notFound();

  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-6 py-16 lg:grid-cols-[1.4fr_1fr] lg:px-8 lg:py-24">
      <div>
        <p className="text-sm font-semibold text-[var(--color-magenta)]">{job.department}</p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--fg)] sm:text-4xl">{job.title}</h1>

        <div className="mt-6 flex flex-wrap gap-6 text-sm text-[var(--muted)]">
          <span className="flex items-center gap-1.5">
            <MapPin className="size-4" /> {job.location}
          </span>
          <span className="flex items-center gap-1.5">
            <Briefcase className="size-4" /> {employmentLabels[job.employment_type]}
          </span>
          {job.deadline && (
            <span className="flex items-center gap-1.5">
              <Calendar className="size-4" /> Apply by {formatDate(job.deadline)}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Users className="size-4" /> {job.openings} opening{job.openings > 1 ? "s" : ""}
          </span>
        </div>

        <div className="mt-10 space-y-8 text-[var(--muted)]">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--fg)]">About the role</h2>
            <p className="mt-2 leading-relaxed">{job.description}</p>
          </div>

          {job.responsibilities.length > 0 && (
            <JobList title="Responsibilities" items={job.responsibilities} />
          )}
          {job.requirements.length > 0 && <JobList title="Requirements" items={job.requirements} />}
          {job.skills.length > 0 && <JobList title="Skills" items={job.skills} />}
          {job.benefits.length > 0 && <JobList title="Benefits" items={job.benefits} />}
        </div>
      </div>

      <div>
        <h2 className="mb-4 font-display text-lg font-semibold text-[var(--fg)]">Apply for this role</h2>
        <JobApplicationForm jobId={job.id} />
      </div>
    </section>
  );
}

function JobList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h2 className="font-display text-lg font-semibold text-[var(--fg)]">{title}</h2>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
