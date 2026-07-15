import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  OPEN: "border-signal-500 text-signal-600 bg-signal-100",
  ACKNOWLEDGED: "border-amber-500 text-amber-600 bg-amber-100",
  IN_PROGRESS: "border-teal-400 text-teal-700 bg-teal-50",
  RESOLVED: "border-teal-600 text-teal-700 bg-teal-100",
  DUPLICATE: "border-line text-ink/50 bg-paper",
  REJECTED: "border-line text-ink/50 bg-paper",
};

const SEVERITY_STYLES: Record<string, string> = {
  LOW: "border-line text-ink/60 bg-paper",
  MEDIUM: "border-amber-500 text-amber-600 bg-amber-100",
  HIGH: "border-signal-500 text-signal-600 bg-signal-100",
  CRITICAL: "border-signal-600 text-white bg-signal-500",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={cn("stamp", STATUS_STYLES[status] ?? STATUS_STYLES.OPEN)}>{status.replace("_", " ")}</span>;
}

export function SeverityBadge({ severity }: { severity: string }) {
  return <span className={cn("stamp", SEVERITY_STYLES[severity] ?? SEVERITY_STYLES.MEDIUM)}>{severity}</span>;
}
