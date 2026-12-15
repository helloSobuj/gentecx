"use client";

import { toast } from "sonner";
import { Select } from "@/components/ui/form-fields";
import { updateLeadStatus } from "./actions";

const stages = ["new", "contacted", "qualified", "proposal", "negotiation", "won", "lost"];

export function LeadStatusSelect({ leadId, status }: { leadId: string; status: string }) {
  return (
    <Select
      defaultValue={status}
      className="h-8 py-1 text-xs capitalize"
      onChange={async (e) => {
        const result = await updateLeadStatus(leadId, e.target.value);
        if (result.success) toast.success("Lead updated.");
        else toast.error(result.error ?? "Couldn't update lead.");
      }}
    >
      {stages.map((s) => (
        <option key={s} value={s} className="capitalize">
          {s}
        </option>
      ))}
    </Select>
  );
}
