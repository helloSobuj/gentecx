import { getAllTestimonialsAdmin } from "@/lib/data/admin";
import { TestimonialsAdminClient } from "./testimonials-admin-client";

export default async function AdminTestimonialsPage() {
  const testimonials = await getAllTestimonialsAdmin();
  return <TestimonialsAdminClient testimonials={testimonials} />;
}
