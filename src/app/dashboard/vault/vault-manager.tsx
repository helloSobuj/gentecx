"use client";

import * as React from "react";
import { toast } from "sonner";
import { Copy, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import { Card, EmptyState } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Textarea } from "@/components/ui/form-fields";
import { formatDate } from "@/lib/utils";
import { createCredential, revealCredential, deleteCredential } from "./actions";
import type { Credential } from "@/types/database";

export function VaultManager({ businessId, credentials }: { businessId: string; credentials: Credential[] }) {
  const [addOpen, setAddOpen] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<Credential | null>(null);
  const [revealed, setRevealed] = React.useState<Record<string, string>>({});
  const [submitting, setSubmitting] = React.useState(false);

  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const result = await createCredential(businessId, formData);
    setSubmitting(false);
    if (result.success) {
      toast.success("Credential saved securely.");
      setAddOpen(false);
    } else {
      toast.error(result.error ?? "Couldn't save credential.");
    }
  }

  async function handleReveal(credential: Credential) {
    if (revealed[credential.id]) {
      setRevealed((prev) => {
        const next = { ...prev };
        delete next[credential.id];
        return next;
      });
      return;
    }
    const result = await revealCredential(credential.id);
    if (result.success && result.secret) {
      setRevealed((prev) => ({ ...prev, [credential.id]: result.secret! }));
    } else {
      toast.error(result.error ?? "Couldn't reveal this credential.");
    }
  }

  async function handleCopy(credential: Credential) {
    const result = await revealCredential(credential.id);
    if (result.success && result.secret) {
      await navigator.clipboard.writeText(result.secret);
      toast.success("Copied to clipboard.");
    } else {
      toast.error(result.error ?? "Couldn't copy this credential.");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    const result = await deleteCredential(deleteTarget.id, businessId);
    if (result.success) {
      toast.success("Credential deleted.");
      setDeleteTarget(null);
    } else {
      toast.error(result.error ?? "Couldn't delete credential.");
    }
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button size="sm" onClick={() => setAddOpen(true)}>
          <Plus className="size-4" /> Add credential
        </Button>
      </div>

      {credentials.length === 0 ? (
        <EmptyState
          title="No credentials stored yet"
          description="Store hosting, domain, ad account, or analytics access info securely — encrypted before it ever reaches the database."
        />
      ) : (
        <div className="space-y-3">
          {credentials.map((cred) => (
            <Card key={cred.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-[var(--fg)]">{cred.name}</p>
                  <p className="text-xs text-[var(--muted)]">
                    {cred.platform} {cred.username && `· ${cred.username}`}
                  </p>
                  <p className="mt-2 font-mono text-sm text-[var(--fg)]">
                    {revealed[cred.id] ?? "••••••••••••"}
                  </p>
                  {cred.notes && <p className="mt-1 text-xs text-[var(--muted)]">{cred.notes}</p>}
                  <p className="mt-2 text-[10px] text-[var(--muted)]">Added {formatDate(cred.created_at)}</p>
                </div>
                <div className="flex gap-1.5">
                  <IconButton onClick={() => handleReveal(cred)} label={revealed[cred.id] ? "Hide" : "Reveal"}>
                    {revealed[cred.id] ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </IconButton>
                  <IconButton onClick={() => handleCopy(cred)} label="Copy">
                    <Copy className="size-4" />
                  </IconButton>
                  <IconButton onClick={() => setDeleteTarget(cred)} label="Delete">
                    <Trash2 className="size-4 text-red-600" />
                  </IconButton>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={addOpen} onClose={() => setAddOpen(false)} title="Add credential" description="The secret is encrypted before it's stored -- nobody, including Gentecx staff, can view it without an explicit reveal action being logged.">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" placeholder="e.g. Hostinger cPanel" required />
          </div>
          <div>
            <Label htmlFor="platform">Platform</Label>
            <Input id="platform" name="platform" placeholder="e.g. hosting, google_ads, facebook" />
          </div>
          <div>
            <Label htmlFor="username">Username / Email</Label>
            <Input id="username" name="username" />
          </div>
          <div>
            <Label htmlFor="secret">Password / Secret</Label>
            <Input id="secret" name="secret" type="password" required />
          </div>
          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" rows={2} />
          </div>
          <Button type="submit" loading={submitting} className="w-full">
            Save securely
          </Button>
        </form>
      </Dialog>

      <Dialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete credential"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This can't be undone.`}
      >
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </Dialog>
    </div>
  );
}

function IconButton({ children, onClick, label }: { children: React.ReactNode; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="rounded-lg border border-[var(--border)] p-2 text-[var(--muted)] hover:border-[var(--color-magenta)] hover:text-[var(--color-magenta)]"
    >
      {children}
    </button>
  );
}
