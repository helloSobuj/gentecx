"use client";

import * as React from "react";
import { toast } from "sonner";
import { AdminTable, type AdminColumn } from "@/components/admin/admin-table";
import { AdminPageHeader, DeleteConfirmDialog } from "@/components/admin/admin-helpers";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea, FieldHint } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/primitives";
import { slugify, formatDate } from "@/lib/utils";
import { createBlogPost, updateBlogPost, deleteBlogPost } from "./actions";
import type { BlogPost, BlogCategory } from "@/types/database";

export function BlogAdminClient({ posts, categories }: { posts: BlogPost[]; categories: BlogCategory[] }) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<BlogPost | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<BlogPost | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [titleValue, setTitleValue] = React.useState("");

  function openCreate() {
    setEditing(null);
    setTitleValue("");
    setDialogOpen(true);
  }
  function openEdit(post: BlogPost) {
    setEditing(post);
    setTitleValue(post.title);
    setDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const result = editing ? await updateBlogPost(editing.id, formData) : await createBlogPost(formData);
    setSubmitting(false);
    if (result.success) {
      toast.success(editing ? "Post updated." : "Post created.");
      setDialogOpen(false);
    } else {
      toast.error(result.error ?? "Something went wrong.");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    const result = await deleteBlogPost(deleteTarget.id);
    if (result.success) toast.success("Post deleted.");
    else toast.error(result.error ?? "Couldn't delete post.");
  }

  const columns: AdminColumn<BlogPost>[] = [
    { header: "Title", cell: (row) => <span className="font-medium text-[var(--fg)]">{row.title}</span> },
    { header: "Category", cell: (row) => row.blog_categories?.name ?? "—" },
    { header: "Published", cell: (row) => formatDate(row.published_at) },
    { header: "Status", cell: (row) => <Badge status={row.status}>{row.status}</Badge> },
  ];

  return (
    <div>
      <AdminPageHeader title="Blog" description="Create, edit and publish blog posts." actionLabel="New post" onAction={openCreate} />
      <AdminTable columns={columns} rows={posts} onEdit={openEdit} onDelete={setDeleteTarget} emptyTitle="No posts yet" />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editing ? "Edit post" : "New post"} className="max-w-2xl">
        <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" required value={titleValue} onChange={(e) => setTitleValue(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" name="slug" defaultValue={editing?.slug ?? slugify(titleValue)} key={editing?.id ?? titleValue} required />
          </div>
          <div>
            <Label htmlFor="excerpt">Excerpt</Label>
            <Textarea id="excerpt" name="excerpt" defaultValue={editing?.excerpt ?? ""} rows={2} />
          </div>
          <div>
            <Label htmlFor="content">Content (HTML)</Label>
            <Textarea id="content" name="content" defaultValue={editing?.content ?? ""} rows={10} required className="font-mono text-xs" />
            <FieldHint>Basic HTML is supported (paragraphs, headings, lists, links). A rich text editor can be swapped in later.</FieldHint>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="categoryId">Category</Label>
              <Select id="categoryId" name="categoryId" defaultValue={editing?.category_id ?? ""}>
                <option value="">Uncategorized</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Select id="status" name="status" defaultValue={editing?.status ?? "draft"}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
                <option value="archived">Archived</option>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="seoTitle">SEO title</Label>
            <Input id="seoTitle" name="seoTitle" defaultValue={editing?.seo_title ?? ""} />
          </div>
          <div>
            <Label htmlFor="seoDescription">SEO description</Label>
            <Textarea id="seoDescription" name="seoDescription" defaultValue={editing?.seo_description ?? ""} rows={2} />
          </div>
          <div className="flex items-center gap-2">
            <input id="featured" name="featured" type="checkbox" defaultChecked={editing?.featured} className="accent-[var(--color-magenta)]" />
            <Label htmlFor="featured" className="mb-0">Featured post</Label>
          </div>
          <Button type="submit" loading={submitting} className="w-full">
            {editing ? "Save changes" : "Create post"}
          </Button>
        </form>
      </Dialog>

      <DeleteConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} itemLabel={deleteTarget?.title ?? ""} />
    </div>
  );
}
