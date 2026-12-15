"use client";

import * as React from "react";
import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/ui/primitives";

export interface AdminColumn<T> {
  header: string;
  cell: (row: T) => React.ReactNode;
  className?: string;
}

export function AdminTable<T extends { id: string }>({
  columns,
  rows,
  onEdit,
  onDelete,
  emptyTitle = "Nothing here yet",
  emptyDescription,
}: {
  columns: AdminColumn<T>[];
  rows: T[];
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const [openMenu, setOpenMenu] = React.useState<string | null>(null);

  if (rows.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="overflow-x-auto rounded-[var(--radius-card)] border border-[var(--border)]">
      <table className="w-full text-sm">
        <thead className="bg-[var(--surface)] text-left text-xs uppercase tracking-wide text-[var(--muted)]">
          <tr>
            {columns.map((col) => (
              <th key={col.header} className={`px-4 py-3 font-medium ${col.className ?? ""}`}>
                {col.header}
              </th>
            ))}
            {(onEdit || onDelete) && <th className="w-10 px-4 py-3" />}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border)] bg-[var(--bg)]">
          {rows.map((row) => (
            <tr key={row.id} className="hover:bg-[var(--surface)]">
              {columns.map((col) => (
                <td key={col.header} className={`px-4 py-3 align-top ${col.className ?? ""}`}>
                  {col.cell(row)}
                </td>
              ))}
              {(onEdit || onDelete) && (
                <td className="relative px-4 py-3 text-right">
                  <button
                    onClick={() => setOpenMenu(openMenu === row.id ? null : row.id)}
                    className="rounded-md p-1.5 text-[var(--muted)] hover:bg-[var(--border)]"
                    aria-label="Row actions"
                  >
                    <MoreVertical className="size-4" />
                  </button>
                  {openMenu === row.id && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setOpenMenu(null)} />
                      <div className="absolute right-4 top-10 z-20 w-36 rounded-lg border border-[var(--border)] bg-[var(--surface)] py-1 shadow-lg">
                        {onEdit && (
                          <button
                            onClick={() => {
                              onEdit(row);
                              setOpenMenu(null);
                            }}
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-[var(--fg)] hover:bg-[var(--border)]/50"
                          >
                            <Pencil className="size-3.5" /> Edit
                          </button>
                        )}
                        {onDelete && (
                          <button
                            onClick={() => {
                              onDelete(row);
                              setOpenMenu(null);
                            }}
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="size-3.5" /> Delete
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
