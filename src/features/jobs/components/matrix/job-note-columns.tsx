import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type RefObject,
} from "react";
import type { ColDef, ICellRendererParams } from "ag-grid-community";
import type { MatrixRow } from "@/features/qc-matrix/matrix-types";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import type { TrackNote } from "../../note-schemas";
import type { JobMatrixModel } from "../../hooks/use-job-matrix";
import { JobNoteInput } from "./job-note-editor";
import { useJobNoteAutosave } from "./use-job-note-editor";
import type { NoteTarget, TrackNoteAutosave } from "../../track-note-autosave";

// Annotator notes stay in the database and API; only their column is hidden.
const VISIBLE_NOTE_ROLES: readonly TrackNote["role"][] = ["qc"];

type Snapshot = { matrix: JobMatrixModel; store: TrackNoteAutosave };

function NoteCell({
  value,
  store,
  node,
  api,
}: ICellRendererParams<MatrixRow, NoteTarget> & { store: TrackNoteAutosave }) {
  return value ? (
    <JobNoteInput
      note={value}
      store={store}
      onError={() => {
        if ((node.rowHeight ?? 34) < 200) {
          node.setRowHeight(200);
          api.onRowHeightChanged();
        }
      }}
    />
  ) : null;
}

function NoteHeader({ displayName }: { displayName: string }) {
  return (
    <div className="flex items-center gap-2 text-xs font-medium text-foreground">
      <span
        className="flex h-5 min-w-5 items-center justify-center rounded bg-foreground/5 px-1 text-[10px] font-semibold text-muted-foreground"
        aria-hidden="true"
      >
        QC
      </span>
      <span title={displayName}>Ghi chú</span>
    </div>
  );
}

const WIDE_NOTES_QUERY = "(min-width: 1440px)";
function subscribeWideNotes(listener: () => void) {
  const media = window.matchMedia(WIDE_NOTES_QUERY);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}
function wideNotesSnapshot() {
  return window.matchMedia(WIDE_NOTES_QUERY).matches;
}
function serverWideNotesSnapshot() {
  return false;
}

export function useJobNoteColumns(jobId: string, matrix: JobMatrixModel) {
  const store = useJobNoteAutosave(jobId, matrix);
  const mobile = useIsMobile();
  const wide = useSyncExternalStore(
    subscribeWideNotes,
    wideNotesSnapshot,
    serverWideNotesSnapshot,
  );
  const snapshot = useRef<Snapshot>({ matrix, store });
  useLayoutEffect(() => {
    snapshot.current = { matrix, store };
    const api = matrix.getGridApi();
    if (api && !api.isDestroyed())
      api.refreshCells({
        columns: VISIBLE_NOTE_ROLES.map((role) => `note-${role}`),
        force: true,
      });
  }, [matrix, store]);
  // AG Grid invokes these callbacks after render; the layout effect refreshes their snapshot.
  const columns = useMemo(
    // eslint-disable-next-line react-hooks/refs
    () => createNoteColumns(snapshot, mobile, wide),
    [mobile, wide],
  );
  const notes = matrix.query.data?.notes;
  const measureRowHeight = useCallback(
    (
      row: MatrixRow,
      api: NonNullable<ReturnType<JobMatrixModel["getGridApi"]>>,
    ) => {
      let lines = 1;
      for (const note of notes ?? []) {
        if (!VISIBLE_NOTE_ROLES.includes(note.role)) continue;
        if (note.trackId !== row.id || !note.content) continue;
        const width =
          api.getColumn(`note-${note.role}`)?.getActualWidth() ?? 224;
        const chars = Math.max(8, Math.floor((width - 16) / 7));
        const count = note.content
          .split("\n")
          .reduce(
            (sum, line) => sum + Math.max(1, Math.ceil(line.length / chars)),
            0,
          );
        lines = Math.max(lines, count);
      }
      return Math.max(34, Math.min(132, lines * 20 + 14));
    },
    [notes],
  );
  return { columns, measureRowHeight };
}

function noteValue(
  matrix: JobMatrixModel,
  role: TrackNote["role"],
  id?: string,
): NoteTarget | undefined {
  const track = matrix.query.data?.tracks.find((item) => item.id === id);
  if (!track || matrix.query.error) return undefined;
  const note = matrix.query.data?.notes.find(
    (item) => item.trackId === id && item.role === role,
  );
  return {
    trackId: track.id,
    label: track.trackKey,
    role,
    content: note?.content ?? "",
    revision: note?.revision ?? 0,
    editable: !!(role === "annotator"
      ? matrix.query.data?.isAnnotator
      : matrix.query.data?.isQc),
  };
}

function createNoteColumns(
  snapshot: RefObject<Snapshot>,
  mobile: boolean,
  wide: boolean,
): ColDef<MatrixRow>[] {
  return VISIBLE_NOTE_ROLES.map((role) => ({
    colId: `note-${role}`,
    headerName: `Ghi chú ${role === "annotator" ? "Annotator" : "QC"}`,
    headerTooltip: "Nhập để tự lưu sau 700ms. Kéo mép cột để chỉnh rộng.",
    headerComponent: NoteHeader,
    headerClass: "!bg-muted/60 !text-foreground !border-l-border",
    pinned: wide ? "right" : null,
    lockPinned: true,
    initialWidth: mobile ? 128 : 224,
    minWidth: 80,
    wrapText: true,
    cellClass:
      "!whitespace-normal !px-2 !bg-muted/15 !border-r-border/50 [&_.ag-cell-wrapper]:h-full [&_.ag-cell-value]:h-full [&_.ag-cell-value]:min-w-0",
    editable: false,
    cellDataType: false,
    valueGetter: ({ data }) =>
      noteValue(snapshot.current.matrix, role, data?.id),
    equals: (a?: NoteTarget, b?: NoteTarget) =>
      a?.trackId === b?.trackId &&
      a?.content === b?.content &&
      a?.revision === b?.revision &&
      a?.editable === b?.editable,
    cellRenderer: NoteCell,
    cellRendererParams: () => ({ store: snapshot.current.store }),
    suppressKeyboardEvent: ({ event }) =>
      event.target instanceof HTMLTextAreaElement ||
      (event.target instanceof HTMLElement &&
        !!event.target.closest("[data-note-input]")),
  }));
}
