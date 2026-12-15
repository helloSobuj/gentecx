import { getAllContactSubmissionsAdmin } from "@/lib/data/admin";
import { ContactMessagesAdminClient } from "./contact-messages-admin-client";

export default async function AdminContactMessagesPage() {
  const messages = await getAllContactSubmissionsAdmin();
  return <ContactMessagesAdminClient messages={messages} />;
}
