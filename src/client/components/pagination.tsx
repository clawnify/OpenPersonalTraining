import { ChevronLeft, ChevronRight } from "lucide-preact";
import { Button } from "@/components/ui/button";
import type { PaginatedState } from "../types";

interface Props {
  pag: PaginatedState;
  setPage: (page: number) => void;
}

export function Pagination({ pag, setPage }: Props) {
  const totalPages = Math.max(1, Math.ceil(pag.total / pag.limit));
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between gap-2 px-4 py-3">
      <span className="text-[0.8125rem] tabular-nums text-muted-foreground">Page {pag.page} of {totalPages}</span>
      <div className="flex items-center gap-1.5">
        <Button variant="outline" size="icon" disabled={pag.page <= 1} onClick={() => setPage(pag.page - 1)} aria-label="Previous page">
          <ChevronLeft />
        </Button>
        <Button variant="outline" size="icon" disabled={pag.page >= totalPages} onClick={() => setPage(pag.page + 1)} aria-label="Next page">
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}
