import { getAllCaseStudiesAdmin } from "@/lib/data/admin";
import { CaseStudiesAdminClient } from "./case-studies-admin-client";

export default async function AdminCaseStudiesPage() {
  const caseStudies = await getAllCaseStudiesAdmin();
  return <CaseStudiesAdminClient caseStudies={caseStudies} />;
}
