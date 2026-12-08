import { useApp } from "../context";
import { X } from "lucide-preact";
import { Button } from "@/components/ui/button";

export function ErrorBanner() {
  const { error, setError } = useApp();
  if (!error) return null;
  return (
    <div role="alert" className="fixed bottom-4 right-4 z-50 flex max-w-md items-center gap-3 rounded-md bg-popover py-2 pl-4 pr-2 text-sm text-destructive shadow-float">
      <span>{error}</span>
      <Button variant="ghost" size="icon" onClick={() => setError(null)} aria-label="Dismiss">
        <X />
      </Button>
    </div>
  );
}
