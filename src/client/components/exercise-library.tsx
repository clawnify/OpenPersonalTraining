import { useState } from "preact/hooks";
import { useApp } from "../context";
import type { Exercise } from "../types";
import { Search, Dumbbell } from "lucide-preact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Chip } from "@/components/ui/chip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Pagination } from "./pagination";
import { exerciseImageUrl } from "@/lib/exercise-image";
import { PageHeader, FilterBar, EmptyState } from "./shared";

const ALL = "__all";

interface FacetSelectProps {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}

function FacetSelect({ label, value, options, onChange }: FacetSelectProps) {
  return (
    <Select
      value={value === "" ? ALL : value}
      onValueChange={(v) => onChange(v === ALL ? "" : v)}
    >
      <SelectTrigger variant="view" aria-label={label}>
        <span className="text-muted-foreground">{label}</span>
        <SelectValue placeholder="All" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All</SelectItem>
        {options.map((opt) => (
          <SelectItem key={opt} value={opt} className="capitalize">
            {opt}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function ExerciseLibrary() {
  const {
    exercises,
    exercisesPag,
    setExercisesPage,
    exercisesSearch,
    setExercisesSearch,
    exerciseFilters,
    setExerciseFilter,
    facets,
  } = useApp();

  const [selected, setSelected] = useState<Exercise | null>(null);

  const filtered = !!exercisesSearch || !!exerciseFilters.body_part || !!exerciseFilters.target || !!exerciseFilters.equipment;

  return (
    <div>
      <PageHeader
        title="Exercise library"
        count={`${exercisesPag.total} ${exercisesPag.total === 1 ? "exercise" : "exercises"}`}
      />

      <FilterBar
        trailing={
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="h-7 w-56 pl-8"
              placeholder="Search exercises…"
              aria-label="Search exercises"
              value={exercisesSearch}
              onChange={(e) =>
                setExercisesSearch((e.target as HTMLInputElement).value)
              }
            />
          </div>
        }
      >
        <FacetSelect
          label="Body part"
          value={exerciseFilters.body_part}
          options={facets.body_parts}
          onChange={(v) => setExerciseFilter("body_part", v)}
        />
        <FacetSelect
          label="Target"
          value={exerciseFilters.target}
          options={facets.targets}
          onChange={(v) => setExerciseFilter("target", v)}
        />
        <FacetSelect
          label="Equipment"
          value={exerciseFilters.equipment}
          options={facets.equipment}
          onChange={(v) => setExerciseFilter("equipment", v)}
        />
      </FilterBar>

      {exercises.length === 0 ? (
        filtered ? (
          <EmptyState
            title="No exercises match"
            description="Nothing matches this search and these filters. Clear them to browse the whole library."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setExercisesSearch("");
                  setExerciseFilter("body_part", "");
                  setExerciseFilter("target", "");
                  setExerciseFilter("equipment", "");
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState icon={<Dumbbell />} title="The exercise library is empty" description="Exercises appear here once the library is seeded." />
        )
      ) : (
        <div className="grid grid-cols-2 gap-4 px-4 py-5 lg:grid-cols-4">
          {exercises.map((ex) => (
            <button
              key={ex.id}
              type="button"
              className="overflow-hidden rounded-md bg-card text-left shadow-edge transition-colors hover:bg-muted"
              onClick={() => setSelected(ex)}
            >
              {exerciseImageUrl(ex.image) && (
                <img
                  src={exerciseImageUrl(ex.image)!}
                  alt={ex.name}
                  loading="lazy"
                  className="aspect-[4/3] w-full bg-card object-cover"
                  onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
                />
              )}
              <div className="space-y-1.5 p-3">
                {ex.body_part && <div className="text-sm capitalize text-muted-foreground">{ex.body_part}</div>}
                <div className="line-clamp-2 text-[0.9375rem] font-semibold capitalize leading-snug">{ex.name}</div>
                <div className="flex flex-wrap gap-1">
                  {ex.target && (
                    <Chip className="capitalize">{ex.target}</Chip>
                  )}
                  {ex.equipment && (
                    <Chip className="capitalize">{ex.equipment}</Chip>
                  )}
                </div>
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {ex.instructions.slice(0, 110)}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      <Pagination pag={exercisesPag} setPage={setExercisesPage} />

      {selected && (
        <ExerciseDetail
          exercise={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

interface ExerciseDetailProps {
  exercise: Exercise;
  onClose: () => void;
}

function ExerciseDetail({ exercise, onClose }: ExerciseDetailProps) {
  const steps = exercise.instructions
    .split(/(?<=\.)\s+/)
    .filter(Boolean);

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="capitalize">{exercise.name}</DialogTitle>
        </DialogHeader>

        {exerciseImageUrl(exercise.image) && (
          <img
            src={exerciseImageUrl(exercise.image)!}
            alt={exercise.name}
            className="w-full rounded-md bg-card object-cover shadow-edge"
            onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
          />
        )}

        <div className="flex flex-wrap gap-1">
          {exercise.body_part && (
            <Chip className="capitalize">{exercise.body_part}</Chip>
          )}
          {exercise.target && (
            <Chip className="capitalize">{exercise.target}</Chip>
          )}
          {exercise.equipment && (
            <Chip className="capitalize">{exercise.equipment}</Chip>
          )}
        </div>

        {exercise.secondary_muscles.length > 0 && (
          <p className="text-sm capitalize text-muted-foreground">
            Secondary: {exercise.secondary_muscles.join(", ")}
          </p>
        )}

        {steps.length > 1 ? (
          <ol className="list-decimal space-y-2 pl-5 text-sm">
            {steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        ) : (
          <p className="text-sm">{exercise.instructions}</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
