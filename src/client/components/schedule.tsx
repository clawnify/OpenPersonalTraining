import { useState } from "preact/hooks";
import { useApp } from "../context";
import type { Session } from "../types";
import { Plus, Pencil, Trash2, CalendarDays } from "lucide-preact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Chip } from "@/components/ui/chip";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "./status-badge";
import { CreateSession } from "./create-session";
import { PageHeader, FilterBar, EmptyState, ConfirmDelete } from "./shared";

// Radix Select forbids an empty-string item value, so use a sentinel for "All"
// and map it back to "" — the filter value stays "" as the API expects.
const ALL = "all";

const TYPE_LABEL: Record<string, string> = {
  session: "Session",
  program: "Program",
  consult: "Consult",
  assessment: "Assessment",
};

export function Schedule() {
  const {
    sessions,
    sessionsDateFilter, setSessionsDateFilter,
    sessionsStatusFilter, setSessionsStatusFilter,
    sessionsTypeFilter, setSessionsTypeFilter,
    deleteSession,
    navigate,
  } = useApp();

  const [showCreate, setShowCreate] = useState(false);
  const [editSession, setEditSession] = useState<Session | null>(null);
  const [deleting, setDeleting] = useState<Session | null>(null);
  const filtered = !!sessionsDateFilter || !!sessionsStatusFilter || !!sessionsTypeFilter;

  return (
    <div>
      <PageHeader title="Schedule" count={`${sessions.length} ${sessions.length === 1 ? "session" : "sessions"}`}>
        <Button onClick={() => setShowCreate(true)}>
          <Plus /> New session
        </Button>
      </PageHeader>

      {showCreate && <CreateSession onClose={() => setShowCreate(false)} />}
      {editSession && <CreateSession session={editSession} onClose={() => setEditSession(null)} />}
      {deleting && (
        <ConfirmDelete
          title={`Delete the session with ${deleting.client_name || "this client"} on ${deleting.scheduled_date}?`}
          description="The session is removed from the schedule. This can't be undone."
          onConfirm={() => deleteSession(deleting.id)}
          onClose={() => setDeleting(null)}
        />
      )}

      <FilterBar>
        <Input
          type="date"
          className="h-7 w-40"
          aria-label="Date"
          value={sessionsDateFilter}
          onChange={(e) => setSessionsDateFilter((e.target as HTMLInputElement).value)}
        />
        {sessionsDateFilter && (
          <Button variant="ghost" onClick={() => setSessionsDateFilter("")}>
            All dates
          </Button>
        )}
        <Select
          value={sessionsStatusFilter || ALL}
          onValueChange={(v) => setSessionsStatusFilter(v === ALL ? "" : v)}
        >
          <SelectTrigger variant="view" aria-label="Status">
            <span className="text-muted-foreground">Status</span>
            <SelectValue placeholder="All" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All</SelectItem>
            <SelectItem value="scheduled">Scheduled</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
            <SelectItem value="no_show">No show</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={sessionsTypeFilter || ALL}
          onValueChange={(v) => setSessionsTypeFilter(v === ALL ? "" : v)}
        >
          <SelectTrigger variant="view" aria-label="Type">
            <span className="text-muted-foreground">Type</span>
            <SelectValue placeholder="All" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All</SelectItem>
            <SelectItem value="session">Session</SelectItem>
            <SelectItem value="program">Program</SelectItem>
            <SelectItem value="consult">Consult</SelectItem>
            <SelectItem value="assessment">Assessment</SelectItem>
          </SelectContent>
        </Select>
      </FilterBar>

      {sessions.length === 0 ? (
        filtered ? (
          <EmptyState
            title="No sessions match"
            description="Nothing matches this date, status and type. Clear the filters to see every session."
            action={
              <Button
                variant="outline"
                onClick={() => { setSessionsDateFilter(""); setSessionsStatusFilter(""); setSessionsTypeFilter(""); }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={<CalendarDays />}
            title="No sessions yet"
            description="Schedule a session to book a client, attach a workout and track attendance."
            action={<Button onClick={() => setShowCreate(true)}><Plus /> New session</Button>}
          />
        )
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-32">Date</TableHead>
              <TableHead className="w-28">Time</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Workout</TableHead>
              <TableHead className="w-28">Type</TableHead>
              <TableHead className="w-28">Status</TableHead>
              <TableHead className="w-20 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessions.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium tabular-nums">{s.scheduled_date}</TableCell>
                <TableCell className="tabular-nums text-muted-foreground">
                  {s.start_time ? `${s.start_time}${s.end_time ? `–${s.end_time}` : ""}` : "—"}
                </TableCell>
                <TableCell>
                  <button
                    className="text-left font-medium hover:underline"
                    onClick={() => navigate(`/clients/${s.client_id}`)}
                  >
                    {s.client_name || "—"}
                  </button>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {s.workout_name || s.title || "—"}
                </TableCell>
                <TableCell>
                  <Chip>{TYPE_LABEL[s.session_type] || s.session_type}</Chip>
                </TableCell>
                <TableCell><StatusBadge status={s.status} /></TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-0.5">
                    <Button variant="ghost" size="icon" onClick={() => setEditSession(s)} aria-label="Edit session">
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="hover:text-destructive"
                      onClick={() => setDeleting(s)}
                      aria-label="Delete session"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
