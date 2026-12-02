import { cn } from "@/lib/utils";

export const PROJECT_STATUS: Record<string, { label: string; className: string }> = {
  acquired: {
    label: "Acquired",
    className: "text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10",
  },
  live: { label: "Live", className: "text-brand border-brand/30 bg-brand/10" },
  building: {
    label: "Building",
    className: "text-sky-600 dark:text-sky-400 border-sky-500/30 bg-sky-500/10",
  },
  research: {
    label: "Research",
    className: "text-violet-600 dark:text-violet-400 border-violet-500/30 bg-violet-500/10",
  },
  active: {
    label: "Active",
    className: "text-sky-600 dark:text-sky-400 border-sky-500/30 bg-sky-500/10",
  },
  inactive: {
    label: "Inactive",
    className: "text-muted-foreground border-border bg-muted/40",
  },
};

export function statusFor(status: string) {
  return PROJECT_STATUS[status] ?? PROJECT_STATUS.active;
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const s = statusFor(status);
  return (
    <span
      className={cn(
        "rounded border px-1.5 py-px font-mono text-[10px] uppercase tracking-wide",
        s.className,
        className,
      )}
    >
      {s.label}
    </span>
  );
}
