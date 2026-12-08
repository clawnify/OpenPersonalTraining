import type { ComponentChildren } from "preact";
import { useState } from "preact/hooks";
import { ArrowLeft } from "lucide-preact";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useApp } from "../context";

/**
 * The page toolbar: 40px, the sidebar's brand row is the same height so their
 * rules run across as one line. Title in 14px / 600 with its count beside it,
 * actions at the right. On a record page `back` adds the way back to its list.
 */
export function PageHeader({
  title,
  count,
  back,
  children,
}: {
  title: ComponentChildren;
  count?: ComponentChildren;
  back?: { label: string; onClick: () => void };
  children?: ComponentChildren;
}) {
  return (
    <header className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b border-border px-4 py-1 md:h-10 md:flex-nowrap md:py-0">
      <div className="flex min-w-0 items-center gap-2">
        {back && (
          <Button variant="ghost" size="icon" className="-ml-1.5" onClick={back.onClick} aria-label={back.label}>
            <ArrowLeft />
          </Button>
        )}
        <h1 className="truncate text-sm font-semibold">{title}</h1>
        {count !== undefined && <span className="shrink-0 text-[0.8125rem] tabular-nums text-muted-foreground">{count}</span>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-1.5">{children}</div>}
    </header>
  );
}

/** Row 2 of a list toolbar: the view's state (filters) left, search right. */
export function FilterBar({ children, trailing }: { children?: ComponentChildren; trailing?: ComponentChildren }) {
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-border px-4 py-2">
      <div className="flex flex-wrap items-center gap-2">{children}</div>
      {trailing && <div className="ml-auto flex items-center gap-2">{trailing}</div>}
    </div>
  );
}

/**
 * An empty state offers a way forward: one line, then the action. Never inside
 * a card. A filtered list with no matches says so and offers to clear instead.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ComponentChildren;
  title: string;
  description?: string;
  action?: ComponentChildren;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-1 px-6 py-16 text-center", className)}>
      {icon && <div className="mb-2 text-faint [&_svg]:size-8 [&_svg]:stroke-[1.5]">{icon}</div>}
      <p className="text-[0.9375rem] font-semibold">{title}</p>
      {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

/** Loading is the shape of the answer: a toolbar and rows, never a spinner. */
export function PageSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="flex h-10 items-center border-b border-border px-4">
        <div className="skeleton h-3 w-32" />
      </div>
      <div className="space-y-4 px-4 py-5">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="skeleton h-3 w-40" />
            <div className="skeleton h-3 flex-1" style={{ maxWidth: `${30 + ((i * 17) % 40)}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * A destructive action confirms in a dialog that names the object and says
 * what is lost. Never window.confirm.
 */
export function ConfirmDelete({
  title,
  description,
  confirmLabel = "Delete",
  onConfirm,
  onClose,
}: {
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}) {
  const { setError } = useApp();
  const [busy, setBusy] = useState(false);
  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open onOpenChange={(open: boolean) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="destructive" disabled={busy} onClick={confirm}>
            {busy ? "Deleting…" : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
