import { useState } from "preact/hooks";
import { useApp } from "../context";
import { Plus, Trash2, Pencil, Check, CreditCard, CircleCheck, Clock } from "lucide-preact";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "./status-badge";
import { CreatePayment } from "./create-payment";
import { PageHeader, FilterBar, EmptyState, ConfirmDelete } from "./shared";
import type { Payment } from "../types";

// Radix Select forbids an empty-string item value, so use a sentinel for "All"
// and map it back to "" — the filter value stays "" as the API expects.
const ALL = "all";

export function PaymentList() {
  const {
    payments, paymentsTotals,
    paymentsStatusFilter, setPaymentsStatusFilter,
    updatePayment, deletePayment, navigate,
  } = useApp();
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<Payment | null>(null);
  const [deleting, setDeleting] = useState<Payment | null>(null);

  return (
    <div>
      <PageHeader title="Payments" count={`${payments.length} ${payments.length === 1 ? "payment" : "payments"}`}>
        <Button onClick={() => setShowCreate(true)}>
          <Plus /> Log payment
        </Button>
      </PageHeader>

      {showCreate && <CreatePayment onClose={() => setShowCreate(false)} />}
      {editing && <CreatePayment payment={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDelete
          title={`Delete the $${deleting.amount.toFixed(2)} payment from ${deleting.client_name || "this client"}?`}
          description="The payment is removed from the client's balance and the totals. This can't be undone."
          onConfirm={() => deletePayment(deleting.id)}
          onClose={() => setDeleting(null)}
        />
      )}

      {/* Both totals are statuses (paid, pending), so each tile takes its status tint. */}
      <div className="grid grid-cols-2 gap-3 px-4 py-4 sm:max-w-xl">
        <div className="relative rounded-md bg-success-tint px-3 py-2.5 text-success shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--success-solid)_20%,transparent)]">
          <CircleCheck className="absolute right-2.5 top-2.5 h-3.5 w-3.5 opacity-50" />
          <div className="text-[1.375rem] font-semibold leading-tight tabular-nums">${paymentsTotals.total_paid.toFixed(2)}</div>
          <div className="mt-0.5 text-[0.8125rem] font-medium">Collected</div>
        </div>
        <div className="relative rounded-md bg-warning-tint px-3 py-2.5 text-warning shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--warning-solid)_20%,transparent)]">
          <Clock className="absolute right-2.5 top-2.5 h-3.5 w-3.5 opacity-50" />
          <div className="text-[1.375rem] font-semibold leading-tight tabular-nums">${paymentsTotals.total_pending.toFixed(2)}</div>
          <div className="mt-0.5 text-[0.8125rem] font-medium">Outstanding</div>
        </div>
      </div>

      <FilterBar>
        <Select
          value={paymentsStatusFilter || ALL}
          onValueChange={(v) => setPaymentsStatusFilter(v === ALL ? "" : v)}
        >
          <SelectTrigger variant="view" aria-label="Status">
            <span className="text-muted-foreground">Status</span>
            <SelectValue placeholder="All" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
          </SelectContent>
        </Select>
      </FilterBar>

      {payments.length === 0 ? (
        paymentsStatusFilter ? (
          <EmptyState
            title={`No ${paymentsStatusFilter} payments`}
            description="Clear the status filter to see every payment."
            action={<Button variant="outline" onClick={() => setPaymentsStatusFilter("")}>Clear filter</Button>}
          />
        ) : (
          <EmptyState
            icon={<CreditCard />}
            title="No payments yet"
            description="Log a payment when a client pays, or mark one pending to track what is owed."
            action={<Button onClick={() => setShowCreate(true)}><Plus /> Log payment</Button>}
          />
        )
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-28">Date</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="w-24">Method</TableHead>
              <TableHead className="w-28 text-right">Amount</TableHead>
              <TableHead className="w-24">Status</TableHead>
              <TableHead className="w-40 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="whitespace-nowrap tabular-nums text-muted-foreground">{p.paid_date || "—"}</TableCell>
                <TableCell>
                  <button
                    className="font-medium hover:underline"
                    onClick={() => navigate("/clients/" + p.client_id)}
                  >
                    {p.client_name || "—"}
                  </button>
                </TableCell>
                <TableCell className="max-w-[16rem] truncate text-muted-foreground">{p.description || "—"}</TableCell>
                <TableCell>{p.method ? <Chip className="capitalize">{p.method}</Chip> : "—"}</TableCell>
                <TableCell className="text-right font-medium tabular-nums">${p.amount.toFixed(2)}</TableCell>
                <TableCell><StatusBadge status={p.status} /></TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-0.5">
                    {p.status === "pending" && (
                      <Button
                        variant="outline"
                        className="mr-1"
                        onClick={() => updatePayment(p.id, { status: "paid" })}
                      >
                        <Check /> Mark paid
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => setEditing(p)} aria-label="Edit payment">
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="hover:text-destructive"
                      onClick={() => setDeleting(p)}
                      aria-label="Delete payment"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={4} className="text-right text-muted-foreground">Total</TableCell>
              <TableCell className="text-right tabular-nums">
                ${payments.reduce((s, p) => s + p.amount, 0).toFixed(2)}
              </TableCell>
              <TableCell />
              <TableCell />
            </TableRow>
          </TableFooter>
        </Table>
      )}
    </div>
  );
}
