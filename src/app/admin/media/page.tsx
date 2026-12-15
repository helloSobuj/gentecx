import { getMediaLibrary } from "@/lib/data/admin";
import { MediaAdminClient } from "./media-admin-client";

export default async function AdminMediaPage() {
  const media = await getMediaLibrary();
  return <MediaAdminClient media={media} />;
}
