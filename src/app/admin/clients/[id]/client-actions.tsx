"use client";

import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Select, Input, Label } from "@/components/ui/form-fields";
import type { Package, Service } from "@/types/database";
import { setBusinessStatus, assignPackage, assignService } from "../actions";

export function ClientActions({
  businessId,
  status,
  packages,
  services,
}: {
  businessId: string;
  status: string;
  packages: Package[];
  services: Service[];
}) {
  const [packageDialog, setPackageDialog] = React.useState(false);
  const [serviceDialog, setServiceDialog] = React.useState(false);

  async function toggleStatus() {
    const next = status === "active" ? "inactive" : "active";
    const result = await setBusinessStatus(businessId, next);
    if (result.success) toast.success(`Client ${next === "active" ? "activated" : "suspended"}.`);
    else toast.error(result.error ?? "Couldn't update status.");
  }

  async function handleAssignPackage(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const packageId = formData.get("packageId")?.toString();
    if (!packageId) return;
    const result = await assignPackage(businessId, packageId);
    if (result.success) {
      toast.success("Package assigned.");
      setPackageDialog(false);
    } else {
      toast.error(result.error ?? "Couldn't assign package.");
    }
  }

  async function handleAssignService(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const serviceId = formData.get("serviceId")?.toString();
    const fee = formData.get("monthlyFee")?.toString();
    if (!serviceId) return;
    const result = await assignService(businessId, serviceId, fee ? Number(fee) : undefined);
    if (result.success) {
      toast.success("Service assigned.");
      setServiceDialog(false);
    } else {
      toast.error(result.error ?? "Couldn't assign service.");
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="outline" onClick={() => setPackageDialog(true)}>
        Assign package
      </Button>
      <Button size="sm" variant="outline" onClick={() => setServiceDialog(true)}>
        Assign service
      </Button>
      <Button size="sm" variant={status === "active" ? "danger" : "primary"} onClick={toggleStatus}>
        {status === "active" ? "Suspend client" : "Activate client"}
      </Button>

      <Dialog open={packageDialog} onClose={() => setPackageDialog(false)} title="Assign package">
        <form onSubmit={handleAssignPackage} className="space-y-4">
          <div>
            <Label htmlFor="packageId">Package</Label>
            <Select id="packageId" name="packageId" required>
              <option value="">Select a package</option>
              {packages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — ${p.monthly_price}/mo
                </option>
              ))}
            </Select>
          </div>
          <Button type="submit" className="w-full">
            Assign
          </Button>
        </form>
      </Dialog>

      <Dialog open={serviceDialog} onClose={() => setServiceDialog(false)} title="Assign service">
        <form onSubmit={handleAssignService} className="space-y-4">
          <div>
            <Label htmlFor="serviceId">Service</Label>
            <Select id="serviceId" name="serviceId" required>
              <option value="">Select a service</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="monthlyFee">Monthly fee (optional)</Label>
            <Input id="monthlyFee" name="monthlyFee" type="number" min={0} />
          </div>
          <Button type="submit" className="w-full">
            Assign
          </Button>
        </form>
      </Dialog>
    </div>
  );
}
