import { cn } from "@/lib/utils";

// A badge is a SIGNAL (DESIGN.md signature #5): a full-radius pill, 20px tall,
// 13px text at medium weight, the status's tint as fill and its text role as
// text, no border.
type Tone = "info" | "success" | "warning" | "danger" | "neutral";

const TONE: Record<Tone, string> = {
  info: "bg-info-tint text-info",
  success: "bg-success-tint text-success",
  warning: "bg-warning-tint text-warning",
  danger: "bg-destructive-tint text-destructive",
  neutral: "bg-muted text-muted-foreground",
};

const STATUS: Record<string, { label: string; tone: Tone }> = {
  // Client
  active: { label: "Active", tone: "success" },
  inactive: { label: "Inactive", tone: "neutral" },
  // Session
  scheduled: { label: "Scheduled", tone: "info" },
  completed: { label: "Completed", tone: "success" },
  cancelled: { label: "Cancelled", tone: "danger" },
  no_show: { label: "No show", tone: "danger" },
  // Payment
  paid: { label: "Paid", tone: "success" },
  pending: { label: "Pending", tone: "warning" },
};

export function StatusBadge({ status }: { status: string }) {
  const config = STATUS[status] || { label: status, tone: "neutral" as const };
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center whitespace-nowrap rounded-full px-2 text-[0.8125rem] font-medium leading-5 capitalize",
        TONE[config.tone],
      )}
    >
      {config.label}
    </span>
  );
}
