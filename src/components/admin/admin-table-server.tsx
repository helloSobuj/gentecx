import { EmptyState } from "@/components/ui/primitives";

export interface AdminServerColumn<T> {
  header: string;
  cell: (row: T) => React.ReactNode;
  className?: string;
}

export function AdminTableServer<T extends { id: string }>({
  columns,
  rows,
  emptyTitle = "Nothing here yet",
  emptyDescription,
}: {
  columns: AdminServerColumn<T>[];
  rows: T[];
  emptyTitle?: string;
  emptyDescription?: string;
}) {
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
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
