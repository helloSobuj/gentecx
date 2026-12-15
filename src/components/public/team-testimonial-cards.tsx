import { Star } from "lucide-react";
import { Linkedin, Twitter } from "lucide-react";
import { Avatar } from "@/components/ui/primitives";
import type { TeamMember, Testimonial } from "@/types/database";

export function TeamMemberCard({ member }: { member: TeamMember }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6">
      <Avatar name={member.full_name} src={member.photo_url} size={64} />
      <h3 className="mt-4 font-display text-base font-semibold text-[var(--fg)]">{member.full_name}</h3>
      <p className="text-sm text-[var(--color-magenta)]">{member.designation}</p>
      {member.bio && <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{member.bio}</p>}
      {member.skills?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {member.skills.slice(0, 4).map((skill) => (
            <span key={skill} className="rounded-full bg-[var(--border)]/60 px-2.5 py-1 text-xs text-[var(--fg)]">
              {skill}
            </span>
          ))}
        </div>
      )}
      {(member.social_links?.linkedin || member.social_links?.twitter) && (
        <div className="mt-4 flex gap-3 text-[var(--muted)]">
          {member.social_links?.linkedin && (
            <a href={member.social_links.linkedin} aria-label={`${member.full_name} on LinkedIn`}>
              <Linkedin className="size-4 hover:text-[var(--color-magenta)]" />
            </a>
          )}
          {member.social_links?.twitter && (
            <a href={member.social_links.twitter} aria-label={`${member.full_name} on Twitter`}>
              <Twitter className="size-4 hover:text-[var(--color-magenta)]" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

export function TestimonialBlock({ testimonial }: { testimonial: Testimonial }) {
  return (
    <div className="border-b border-[var(--border)] py-8 first:pt-0 last:border-b-0">
      <div className="mb-3 flex gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`size-4 ${i < testimonial.rating ? "fill-[var(--color-magenta)] text-[var(--color-magenta)]" : "text-[var(--border)]"}`}
          />
        ))}
      </div>
      <p className="font-display text-lg leading-relaxed text-[var(--fg)]">&ldquo;{testimonial.review}&rdquo;</p>
      <div className="mt-4 flex items-center gap-3">
        <Avatar name={testimonial.client_name} src={testimonial.photo_url} size={40} />
        <div>
          <p className="text-sm font-semibold text-[var(--fg)]">{testimonial.client_name}</p>
          <p className="text-xs text-[var(--muted)]">
            {testimonial.position ? `${testimonial.position}, ` : ""}
            {testimonial.company}
          </p>
        </div>
      </div>
    </div>
  );
}
