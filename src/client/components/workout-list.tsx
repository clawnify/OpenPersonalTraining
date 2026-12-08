import { useState } from "preact/hooks";
import { useApp } from "../context";
import { ClipboardList, Plus, Search } from "lucide-preact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Chip } from "@/components/ui/chip";
import { CreateWorkout } from "./create-workout";
import { PageHeader, FilterBar, EmptyState } from "./shared";

export function WorkoutList() {
  const { workouts, workoutsSearch, setWorkoutsSearch, navigate } = useApp();
  const [showCreate, setShowCreate] = useState(false);

  return (
    <div>
      <PageHeader title="Workouts" count={`${workouts.length} ${workouts.length === 1 ? "workout" : "workouts"}`}>
        <Button onClick={() => setShowCreate(true)}>
          <Plus /> New workout
        </Button>
      </PageHeader>

      <FilterBar
        trailing={
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="h-7 w-56 pl-8"
              placeholder="Search workouts…"
              aria-label="Search workouts"
              value={workoutsSearch}
              onChange={(e) => setWorkoutsSearch((e.target as HTMLInputElement).value)}
            />
          </div>
        }
      />

      {workouts.length === 0 ? (
        workoutsSearch ? (
          <EmptyState
            title="No workouts match"
            description={`Nothing matches “${workoutsSearch}”.`}
            action={<Button variant="outline" onClick={() => setWorkoutsSearch("")}>Clear search</Button>}
          />
        ) : (
          <EmptyState
            icon={<ClipboardList />}
            title="No workouts yet"
            description="Create your first workout to start adding exercises."
            action={<Button onClick={() => setShowCreate(true)}><Plus /> New workout</Button>}
          />
        )
      ) : (
        <div className="grid gap-4 px-4 py-5 sm:grid-cols-2 lg:grid-cols-3">
          {workouts.map((w) => (
            <button
              key={w.id}
              type="button"
              className="space-y-1.5 rounded-md bg-card p-4 text-left shadow-edge transition-colors hover:bg-muted"
              onClick={() => navigate("/workouts/" + w.id)}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="font-semibold">{w.name}</div>
                {w.category && (
                  <Chip className="shrink-0 capitalize">{w.category}</Chip>
                )}
              </div>
              <div className="text-[0.8125rem] tabular-nums text-muted-foreground">
                {w.exercise_count ?? 0} exercises
              </div>
              {w.description && (
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {w.description}
                </p>
              )}
            </button>
          ))}
        </div>
      )}

      {showCreate && <CreateWorkout onClose={() => setShowCreate(false)} />}
    </div>
  );
}
