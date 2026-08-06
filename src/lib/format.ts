export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export const PROJECT_STATUSES = [
  "PLANNING",
  "IN_PROGRESS",
  "ON_HOLD",
  "COMPLETED",
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const STATUS_META: Record<
  string,
  { label: string; className: string }
> = {
  PLANNING: {
    label: "Planning",
    className: "bg-amber-100 text-amber-800 ring-amber-600/20",
  },
  IN_PROGRESS: {
    label: "In Progress",
    className: "bg-blue-100 text-blue-800 ring-blue-600/20",
  },
  ON_HOLD: {
    label: "On Hold",
    className: "bg-rose-100 text-rose-800 ring-rose-600/20",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-emerald-100 text-emerald-800 ring-emerald-600/20",
  },
};

export function statusMeta(status: string) {
  return (
    STATUS_META[status] ?? {
      label: status,
      className: "bg-gray-100 text-gray-800 ring-gray-600/20",
    }
  );
}
