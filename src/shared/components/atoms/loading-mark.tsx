import { Layers3 } from "lucide-react";

export function LoadingMark({ compact = false }: { compact?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="loading-mark"
      data-compact={compact || undefined}
    >
      <div className="loading-mark-orbit" />
      <div className="loading-mark-core">
        <Layers3 className={compact ? "size-6" : "size-7"} strokeWidth={1.6} />
      </div>
    </div>
  );
}
