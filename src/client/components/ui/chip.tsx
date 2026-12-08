import type { ComponentChildren } from "preact";
import { cn } from "@/lib/utils";

/**
 * A chip is a FACT (DESIGN.md signature #5): a quiet surface-sunken pill with
 * 4px corners, 13px muted text and no border, 20px tall like every pill. Use
 * for enumerable metadata: muscle, equipment, category, method. Attention
 * states use <StatusBadge> instead.
 */
export function Chip({
  children,
  className,
}: {
  children: ComponentChildren;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center whitespace-nowrap rounded-xs bg-muted px-2 text-[0.8125rem] leading-5 text-muted-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}
