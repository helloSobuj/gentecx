"use client";

import * as React from "react";
import { toast } from "sonner";
import { Select } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import type { Package } from "@/types/database";
import { requestPackageChange } from "./actions";

export function PackagePicker({
  clientPackageId,
  currentPackageId,
  packages,
}: {
  clientPackageId: string;
  currentPackageId: string;
  packages: Package[];
}) {
  const [selected, setSelected] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  async function handleRequest() {
    if (!selected) return;
    setSubmitting(true);
    const result = await requestPackageChange(clientPackageId, selected);
    setSubmitting(false);
    if (result.success) {
      toast.success("Change request sent. Your account manager will follow up shortly.");
    } else {
      toast.error(result.error ?? "Couldn't submit request.");
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Select value={selected} onChange={(e) => setSelected(e.target.value)} className="sm:max-w-xs">
        <option value="">Select a package</option>
        {packages
          .filter((p) => p.id !== currentPackageId)
          .map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} — ${p.monthly_price}/mo
            </option>
          ))}
      </Select>
      <Button type="button" onClick={handleRequest} loading={submitting} disabled={!selected} variant="outline">
        Request change
      </Button>
    </div>
  );
}
