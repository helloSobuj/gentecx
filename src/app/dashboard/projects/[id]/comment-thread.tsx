"use client";

import * as React from "react";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { addProjectComment } from "./actions";

interface CommentRow {
  id: string;
  message: string;
  created_at: string;
  author_id: string | null;
}

export function CommentThread({ projectId, comments }: { projectId: string; comments: CommentRow[] }) {
  const [message, setMessage] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const result = await addProjectComment(projectId, message);
    setSubmitting(false);
    if (result.success) {
      setMessage("");
    } else {
      toast.error(result.error ?? "Couldn't post comment.");
    }
  }

  return (
    <div>
      <div className="space-y-4">
        {comments.length === 0 && <p className="text-sm text-[var(--muted)]">No comments yet.</p>}
        {comments.map((c) => (
          <div key={c.id} className="rounded-lg border border-[var(--border)] p-4">
            <p className="text-sm text-[var(--fg)]">{c.message}</p>
            <p className="mt-2 text-xs text-[var(--muted)]">{formatDate(c.created_at)}</p>
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <Textarea
          placeholder="Add a comment..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
        />
        <Button type="submit" size="sm" loading={submitting}>
          Post comment
        </Button>
      </form>
    </div>
  );
}
