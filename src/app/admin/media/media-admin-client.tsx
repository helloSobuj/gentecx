"use client";

import * as React from "react";
import { toast } from "sonner";
import { Trash2, Upload, Copy } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-helpers";
import { EmptyState } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { uploadMedia, deleteMedia } from "./actions";
import type { MediaItem } from "@/types/database";

export function MediaAdminClient({ media }: { media: MediaItem[] }) {
  const [uploading, setUploading] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.set("file", file);
    setUploading(true);
    const result = await uploadMedia(formData);
    setUploading(false);
    if (result.success) toast.success("File uploaded.");
    else toast.error(result.error ?? "Upload failed.");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleDelete(item: MediaItem) {
    const result = await deleteMedia(item.id, item.storage_path);
    if (result.success) toast.success("File deleted.");
    else toast.error(result.error ?? "Couldn't delete file.");
  }

  function copyUrl(url: string) {
    navigator.clipboard.writeText(url);
    toast.success("URL copied.");
  }

  return (
    <div>
      <AdminPageHeader title="Media Library" description="Images, logos and documents used across the site." />
      <div className="mb-6">
        <input ref={fileInputRef} type="file" onChange={handleUpload} className="hidden" id="media-upload" />
        <Button size="sm" onClick={() => fileInputRef.current?.click()} loading={uploading}>
          <Upload className="size-4" /> Upload file
        </Button>
      </div>

      {media.length === 0 ? (
        <EmptyState title="No files uploaded yet" />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {media.map((item) => (
            <div key={item.id} className="group relative overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)]">
              {item.file_type?.startsWith("image/") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.url} alt={item.file_name} className="aspect-square w-full object-cover" />
              ) : (
                <div className="flex aspect-square w-full items-center justify-center bg-[var(--surface)] p-2 text-center text-xs text-[var(--muted)]">
                  {item.file_name}
                </div>
              )}
              <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                <button onClick={() => copyUrl(item.url)} className="rounded-full bg-white p-2" aria-label="Copy URL">
                  <Copy className="size-4" />
                </button>
                <button onClick={() => handleDelete(item)} className="rounded-full bg-white p-2" aria-label="Delete">
                  <Trash2 className="size-4 text-red-600" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
