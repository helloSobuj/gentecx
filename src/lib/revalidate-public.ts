import "server-only";
import { revalidatePath, updateTag } from "next/cache";
import { PUBLIC_CONTENT_TAG } from "@/lib/cache-tags";

/**
 * Call from admin Server Actions after changing anything shown on the public
 * site. Expires the cached Supabase queries immediately (otherwise edits took
 * up to 60s to appear) and re-renders the public pages.
 */
export function revalidatePublicContent() {
  try {
    updateTag(PUBLIC_CONTENT_TAG);
  } catch {
    // updateTag only works inside Server Actions; ignore elsewhere.
  }
  revalidatePath("/", "layout");
}
