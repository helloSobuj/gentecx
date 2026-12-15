import type { Metadata } from "next";
import Link from "next/link";
import { Briefcase, Clock, MapPin } from "lucide-react";
import { getPublishedJobs } from "@/lib/data/public";
import { EmptyState } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Careers",
  description: "Open roles at Gentecx across strategy, media, design and engineering.",
};

const employmentLabels: Record<string, string> = {
  full_time: "Full Time",
  part_time: "Part Time",
  internship: "Internship",
  contract: "Contract",
  remote: "Remote",
  hybrid: "Hybrid",
};

export default async function CareersPage() {
  const jobs = await getPublishedJobs();

  return (
    <>
      <section className="mx-auto max-w-4xl px-6 pb-8 pt-16 text-center lg:px-8 lg:pt-24">
        <p className="mb-4 text-sm font-semibold text-[var(--color-magenta)]">Careers</p>
        <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--fg)] sm:text-5xl">
          Build your career at Gentecx.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-[var(--muted)]">
          We're a team of specialists who care about craft and results. Here's what's open right now.
        </p>
      </section>

      <section className="mx-auto max-w-4xl px-6 py-16 lg:px-8">
        {jobs.length === 0 ? (
          <EmptyState title="No open roles right now" description="Check back soon, or publish jobs from the admin dashboard." />
        ) : (
          <div className="divide-y divide-[var(--border)] rounded-[var(--radius-card)] border border-[var(--border)]">
            {jobs.map((job) => (
              <Link
                key={job.id}
                href={`/careers/${job.slug}`}
                className="flex flex-col gap-3 p-6 transition-colors hover:bg-[var(--surface)] sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h3 className="font-display text-lg font-semibold text-[var(--fg)]">{job.title}</h3>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-[var(--muted)]">
                    <span className="flex items-center gap-1.5">
                      <Briefcase className="size-4" /> {job.department}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="size-4" /> {job.location}
                    </span>
                    {job.experience_level && (
                      <span className="flex items-center gap-1.5">
                        <Clock className="size-4" /> {job.experience_level}
                      </span>
                    )}
                  </div>
                </div>
                <Badge>{employmentLabels[job.employment_type]}</Badge>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
