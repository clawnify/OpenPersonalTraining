import { useState } from "preact/hooks";
import type { ComponentChildren } from "preact";
import { useApp } from "../context";
import { Trash2, Mail, Phone, Plus, Pencil } from "lucide-preact";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { StatusBadge } from "./status-badge";
import { CreateClient } from "./create-client";
import { CreateSession } from "./create-session";
import { CreatePayment } from "./create-payment";
import { PageHeader, PageSkeleton, ConfirmDelete } from "./shared";

const TYPE_LABEL: Record<string, string> = {
  session: "Session",
  program: "Program",
  consult: "Consult",
  assessment: "Assessment",
};

/** A section of the record: title with its count and add action, then rows in one card. */
function Section({ title, count, action, empty, children }: {
  title: string;
  count: number;
  action: ComponentChildren;
  empty: string;
  children: ComponentChildren;
}) {
  return (
    <section>
      <div className="mb-2 flex h-7 items-center justify-between gap-3">
        <h2 className="flex items-baseline gap-2">
          <span className="card-title">{title}</span>
          <span className="text-[0.8125rem] tabular-nums text-muted-foreground">{count}</span>
        </h2>
        {action}
      </div>
      {count === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <div className="divide-y divide-border rounded-md bg-card px-4 shadow-edge">{children}</div>
      )}
    </section>
  );
}

export function ClientDetail() {
  const { selectedClient, selectedClientSessions, selectedClientPayments, navigate, deleteClient } = useApp();
  const [showEdit, setShowEdit] = useState(false);
  const [showSession, setShowSession] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!selectedClient) return <PageSkeleton />;

  const client = selectedClient;

  return (
    <div>
      {showEdit && <CreateClient client={client} onClose={() => setShowEdit(false)} />}
      {showSession && <CreateSession presetClientId={client.id} onClose={() => setShowSession(false)} />}
      {showPayment && <CreatePayment presetClientId={client.id} onClose={() => setShowPayment(false)} />}
      {confirmDelete && (
        <ConfirmDelete
          title={`Delete ${client.name}?`}
          description="This removes the client and can't be undone."
          onConfirm={async () => { await deleteClient(client.id); navigate("/clients"); }}
          onClose={() => setConfirmDelete(false)}
        />
      )}

      <PageHeader
        title={client.name}
        count={<StatusBadge status={client.status} />}
        back={{ label: "Back to clients", onClick: () => navigate("/clients") }}
      >
        <Button variant="outline" onClick={() => setShowEdit(true)}><Pencil /> Edit</Button>
        <Button variant="destructive" onClick={() => setConfirmDelete(true)}>
          <Trash2 /> Delete
        </Button>
      </PageHeader>

      <div className="max-w-[80rem] space-y-6 px-4 py-5">
        <section className="space-y-4 rounded-md bg-card p-5 shadow-edge">
          <div>
            <p className="section-label mb-1">Goal</p>
            <div className="text-[1.0625rem] font-medium">{client.goal || <span className="text-faint">No goal set</span>}</div>
          </div>
          {(client.email || client.phone) && (
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
              {client.email && (
                <span className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-muted-foreground" /> {client.email}
                </span>
              )}
              {client.phone && (
                <span className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-muted-foreground" /> {client.phone}
                </span>
              )}
            </div>
          )}
          {client.notes && (
            <div>
              <p className="section-label mb-1">Notes</p>
              <p className="whitespace-pre-wrap text-sm">{client.notes}</p>
            </div>
          )}
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <Section
            title="Sessions"
            count={selectedClientSessions.length}
            empty="No sessions yet. Schedule the first one."
            action={<Button variant="outline" onClick={() => setShowSession(true)}><Plus /> Schedule</Button>}
          >
            {selectedClientSessions.map((s) => (
              <div key={s.id} className="flex min-h-12 items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <div className="truncate font-medium">{s.workout_name || s.title || "—"}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[0.8125rem] text-muted-foreground">
                    <span className="tabular-nums">{s.scheduled_date} · {s.start_time && s.end_time ? `${s.start_time}–${s.end_time}` : "—"}</span>
                    <Chip>{TYPE_LABEL[s.session_type] || s.session_type}</Chip>
                  </div>
                </div>
                <StatusBadge status={s.status} />
              </div>
            ))}
          </Section>

          <Section
            title="Payments"
            count={selectedClientPayments.length}
            empty="No payments yet. Log one when the client pays."
            action={<Button variant="outline" onClick={() => setShowPayment(true)}><Plus /> Log payment</Button>}
          >
            {selectedClientPayments.map((p) => (
              <div key={p.id} className="flex min-h-12 items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <div className="text-sm font-medium tabular-nums">${p.amount.toFixed(2)}</div>
                  <div className="truncate text-[0.8125rem] text-muted-foreground">
                    {p.paid_date} · {p.description || "—"}{p.method ? ` · ${p.method}` : ""}
                  </div>
                </div>
                <StatusBadge status={p.status} />
              </div>
            ))}
          </Section>
        </div>
      </div>
    </div>
  );
}
