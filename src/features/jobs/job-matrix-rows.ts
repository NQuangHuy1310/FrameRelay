import { annotationAt } from "./annotation-progress";
import { replaceEqualDeep } from "@tanstack/react-query";
import type { z } from "zod";
import type { JobReview } from "@/features/qc-matrix/job-review-schemas";
import type { CellResult } from "@/features/qc-matrix/region-contract";
import type { MatrixRow } from "@/features/qc-matrix/matrix-types";
import type { trackPageSchema } from "./schemas";

type Track = Pick<
  z.infer<typeof trackPageSchema>["tracks"][number],
  "id" | "trackKey" | "className" | "ranges"
>;

export function createJobMatrixRows(
  tracks: Track[],
  start: number,
  end: number,
  edits: ReadonlyMap<string, CellResult> = new Map(),
): MatrixRow[] {
  return tracks.map((track) => {
    const cells: MatrixRow["cells"] = {};
    for (let frame = start; frame <= end; frame++) {
      const draft = edits.get(`${track.id}:${frame}`);
      const present = track.ranges.some(
        (range) => range.start <= frame && frame <= range.end,
      );
      if (draft || present)
        cells[String(frame)] = draft ?? { review: "pending", errorCodes: [] };
    }
    return {
      id: track.id,
      label: track.trackKey,
      className: track.className,
      cells,
    };
  });
}

export function createJobReviewRows(
  data: JobReview | undefined,
  start: number,
  end: number,
  busy: boolean,
): MatrixRow[] {
  const results = new Map(
    data?.cells.map((cell) => [`${cell.trackId}:${cell.frame}`, cell.result]),
  );
  const resolutions = new Map<string, NonNullable<MatrixRow["resolutions"]>>();
  for (const cell of data?.cells ?? []) {
    const row = resolutions.get(cell.trackId) ?? {};
    row[String(cell.frame)] = cell.resolution;
    resolutions.set(cell.trackId, row);
  }
  const editable = new Set(
    data?.tracks
      .filter((track) => track.sentRanges.length > 0 && track.reviewOpen)
      .map((track) => track.id),
  );
  const tracksById = new Map(data?.tracks.map((track) => [track.id, track]));
  return createJobMatrixRows(data?.tracks ?? [], start, end, results).map(
    (row) => {
      const track = tracksById.get(row.id)!;
      const annotations = Object.fromEntries<ReturnType<typeof annotationAt>>(
        Object.keys(row.cells).map((frame) => [
          frame,
          annotationAt(track, Number(frame)),
        ]),
      );
      return {
        ...row,
        annotations,
        editableFrames: Object.keys(annotations).filter(
          (frame) => annotations[frame] === "submitted",
        ),
        editable: !!data?.isQc && !busy && editable.has(row.id),
        resolutions: resolutions.get(row.id),
      };
    },
  );
}

export function mergeJobReviewPages(pages: JobReview[] = []) {
  const latest = pages.at(-1);
  if (!latest) return undefined;
  const tracks = new Map(
    pages.flatMap((page) =>
      page.tracks.map((track) => [track.id, track] as const),
    ),
  );
  const cells = new Map(
    pages.flatMap((page) =>
      page.cells.map(
        (cell) => [`${cell.trackId}:${cell.frame}`, cell] as const,
      ),
    ),
  );
  return {
    ...latest,
    tracks: [...tracks.values()],
    cells: [...cells.values()],
    notes: [
      ...new Map(
        pages.flatMap((page) =>
          page.notes.map(
            (note) => [`${note.trackId}:${note.role}`, note] as const,
          ),
        ),
      ).values(),
    ],
  };
}

export function createJobReviewRowsSelector() {
  let previous: MatrixRow[] = [];
  return (
    data: JobReview | undefined,
    start: number,
    end: number,
    busy: boolean,
  ) => {
    const byId = new Map(previous.map((row) => [row.id, row]));
    const next = createJobReviewRows(data, start, end, busy).map((row) =>
      replaceEqualDeep(byId.get(row.id), row),
    );
    if (
      next.length === previous.length &&
      next.every((row, index) => row === previous[index])
    )
      return previous;
    previous = next;
    return next;
  };
}
