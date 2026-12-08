import { useApp } from "../context";
import { CalendarDays, Users, Dumbbell, DollarSign, ClipboardList, Clock, ChevronRight } from "lucide-preact";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { PageHeader, EmptyState } from "./shared";

const TYPE_LABEL: Record<string, string> = {
  session: "Session",
  program: "Program",
  consult: "Consult",
  assessment: "Assessment",
};

export function Dashboard() {
  const { stats, navigate, sessions } = useApp();

  const todayStr = new Date().toISOString().split("T")[0];
  const todaySessions = sessions
    .filter((s) => s.scheduled_date === todayStr && s.status === "scheduled")
    .sort((a, b) => (a.start_time || "99").localeCompare(b.start_time || "99"));

  // Value first, label under, an icon top-right at half strength. Plain counts
  // stay white with the hairline ring; a tint would claim the stat is a status.
  const statTiles = [
    { label: "Sessions today", value: stats.sessions_today, icon: CalendarDays, path: "/schedule" },
    { label: "Upcoming", value: stats.upcoming_sessions, icon: Clock, path: "/schedule" },
    { label: "Active clients", value: stats.active_clients, icon: Users, path: "/clients" },
    { label: "Workouts", value: stats.workouts, icon: ClipboardList, path: "/workouts" },
    { label: "Exercises", value: stats.exercises, icon: Dumbbell, path: "/exercises" },
    { label: "Revenue", value: `$${stats.revenue.toFixed(0)}`, icon: DollarSign, path: "/payments" },
  ];

  return (
    <div>
      <PageHeader title="Dashboard" />

      <div className="max-w-[80rem] space-y-6 px-4 py-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {statTiles.map((stat) => (
            <button
              key={stat.label}
              type="button"
              className="relative rounded-md bg-card px-3 py-2.5 text-left shadow-edge transition-colors hover:bg-muted"
              onClick={() => navigate(stat.path)}
            >
              <stat.icon className="absolute right-2.5 top-2.5 h-3.5 w-3.5 opacity-50" />
              <div className="text-[1.375rem] font-semibold leading-tight tabular-nums">{stat.value}</div>
              <div className="mt-0.5 text-[0.8125rem] font-medium text-muted-foreground">{stat.label}</div>
            </button>
          ))}
        </div>

        {todaySessions.length === 0 ? (
          <div>
            <p className="section-label">Today's schedule</p>
            <EmptyState
              icon={<CalendarDays />}
              title="Nothing scheduled for today"
              description="Sessions you schedule for today appear here with their time, client and workout."
              action={<Button variant="outline" onClick={() => navigate("/schedule")}>Open schedule</Button>}
            />
          </div>
        ) : (
          <section className="rounded-md bg-card p-5 shadow-edge">
            <button type="button" className="group mb-2 flex items-center gap-1" onClick={() => navigate("/schedule")}>
              <span className="card-title">Today's schedule</span>
              <span className="ml-1 text-[0.8125rem] tabular-nums text-muted-foreground">{todaySessions.length}</span>
              <ChevronRight className="h-4 w-4 text-faint transition-colors group-hover:text-foreground" />
            </button>
            <div className="divide-y divide-border">
              {todaySessions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="-mx-2 flex h-12 w-[calc(100%+1rem)] items-center gap-3 rounded-sm px-2 text-left transition-colors hover:bg-muted"
                  onClick={() => navigate(`/clients/${s.client_id}`)}
                >
                  <span className="w-12 shrink-0 text-sm font-medium tabular-nums">{s.start_time || "—"}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{s.client_name}</span>
                    <span className="block truncate text-sm text-muted-foreground">{s.workout_name || s.title || "No workout"}</span>
                  </span>
                  <Chip>{TYPE_LABEL[s.session_type] || s.session_type}</Chip>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
