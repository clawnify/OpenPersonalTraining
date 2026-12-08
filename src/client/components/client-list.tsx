import { useState } from "preact/hooks";
import { useApp } from "../context";
import { Plus, Search, Users } from "lucide-preact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "./status-badge";
import { Pagination } from "./pagination";
import { CreateClient } from "./create-client";
import { PageHeader, FilterBar, EmptyState } from "./shared";

// Radix Select forbids an empty-string item value, so use a sentinel for "All"
// and map it back to "" — the filter value stays "" as the API expects.
const ALL = "all";

export function ClientList() {
  const {
    clients, clientsPag, setClientsPage,
    clientsSearch, setClientsSearch,
    clientsStatusFilter, setClientsStatusFilter,
    navigate,
  } = useApp();
  const [showCreate, setShowCreate] = useState(false);
  const filtered = !!clientsSearch || !!clientsStatusFilter;

  return (
    <div>
      <PageHeader title="Clients" count={`${clientsPag.total} ${clientsPag.total === 1 ? "client" : "clients"}`}>
        <Button onClick={() => setShowCreate(true)}>
          <Plus /> Add client
        </Button>
      </PageHeader>

      {showCreate && <CreateClient onClose={() => setShowCreate(false)} />}

      <FilterBar
        trailing={
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="h-7 w-56 pl-8"
              placeholder="Search clients…"
              aria-label="Search clients"
              value={clientsSearch}
              onInput={(e) => setClientsSearch((e.target as HTMLInputElement).value)}
            />
          </div>
        }
      >
        <Select
          value={clientsStatusFilter || ALL}
          onValueChange={(v) => setClientsStatusFilter(v === ALL ? "" : v)}
        >
          <SelectTrigger variant="view" aria-label="Status">
            <span className="text-muted-foreground">Status</span>
            <SelectValue placeholder="All" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </FilterBar>

      {clients.length === 0 ? (
        filtered ? (
          <EmptyState
            title="No clients match"
            description="Nothing matches this search and status. Clear them to see every client."
            action={
              <Button variant="outline" onClick={() => { setClientsSearch(""); setClientsStatusFilter(""); }}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={<Users />}
            title="No clients yet"
            description="Add your first client to schedule sessions, assign workouts and log payments."
            action={<Button onClick={() => setShowCreate(true)}><Plus /> Add client</Button>}
          />
        )
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Goal</TableHead>
                <TableHead className="w-28">Status</TableHead>
                <TableHead className="w-24 text-right">Sessions</TableHead>
                <TableHead className="w-24 text-right">Balance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clients.map((c) => (
                <TableRow key={c.id} className="cursor-pointer" onClick={() => navigate(`/clients/${c.id}`)}>
                  <TableCell className="whitespace-nowrap font-medium">{c.name}</TableCell>
                  <TableCell className="max-w-[16rem] truncate text-muted-foreground">{c.goal || "—"}</TableCell>
                  <TableCell><StatusBadge status={c.status} /></TableCell>
                  <TableCell className="text-right tabular-nums">{c.session_count ?? 0}</TableCell>
                  <TableCell className="text-right">
                    {c.balance_due && c.balance_due > 0 ? (
                      <span className="font-medium tabular-nums text-warning">${c.balance_due.toFixed(0)}</span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination pag={clientsPag} setPage={setClientsPage} />
        </>
      )}
    </div>
  );
}
