import { getAllTeamAdmin } from "@/lib/data/admin";
import { TeamAdminClient } from "./team-admin-client";

export default async function AdminTeamPage() {
  const team = await getAllTeamAdmin();
  return <TeamAdminClient team={team} />;
}
