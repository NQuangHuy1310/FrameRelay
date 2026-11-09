import type { MatrixRow } from "../matrix-types";
import {
  parseRegionResponse,
  regionQuerySchema,
  type CellResult,
  type RegionQuery,
} from "../region-contract";

export const errorCatalog = [
  { code: "P", label: "Sai vị trí (box lệch khỏi hoặc cắt vào lidar point)" },
  { code: "T", label: "Sai kích thước của đối tượng trong khung hình" },
  { code: "M", label: "Thiếu đối tượng cần gán nhãn trong frame" },
  {
    code: "A",
    label: "Sai thuộc tính — nhãn tiếng Việt dài để kiểm tra xuống dòng",
  },
];
export type FixtureScale = { totalTracks: number; totalFrames: number };

export const defaultScale: FixtureScale = {
  totalTracks: 200,
  totalFrames: 10_000,
};
export const initialQuery: RegionQuery = {
  jobId: "prototype-job",
  startFrame: 0,
  endFrame: 99,
  trackLimit: 50,
};
export const trackId = (index: number) =>
  `track-${String(index).padStart(6, "0")}`;

export function createFixture(queryInput: RegionQuery, scale: FixtureScale) {
  const query = regionQuerySchema.parse(queryInput);
  const after = query.afterTrackId ? Number(query.afterTrackId.slice(6)) : 0;
  const count = Math.min(
    query.trackLimit,
    Math.max(0, scale.totalTracks - after),
  );
  const end = Math.min(query.endFrame, scale.totalFrames - 1);
  const tracks = Array.from({ length: count }, (_, index) => {
    const number = after + index + 1;
    const start = Math.max(query.startFrame, number % 3 === 0 ? 5 : 0);
    return {
      id: trackId(number),
      label: `Track ${number} · Phương tiện cần kiểm tra`,
      ranges: start <= end ? [{ start, end }] : [],
    };
  });
  const cells = tracks.flatMap((track, index) => {
    const results = [];
    for (const range of track.ranges) {
      for (let frame = range.start; frame <= range.end; frame++) {
        if ((frame + after + index) % 5 !== 0) continue;
        results.push({
          trackId: track.id,
          frame,
          result: {
            review: "reviewed" as const,
            errorCodes: frame % 2 ? ["P", "T"] : [],
          },
        });
      }
    }
    return results;
  });
  return parseRegionResponse({
    query,
    tracks,
    cells,
    nextTrackId:
      after + count < scale.totalTracks ? (tracks.at(-1)?.id ?? null) : null,
  });
}

export function createRows(
  region: ReturnType<typeof createFixture>,
  edits: Map<string, CellResult>,
): MatrixRow[] {
  const results = new Map(
    region.cells.map((cell) => [`${cell.trackId}:${cell.frame}`, cell.result]),
  );
  return region.tracks.map((track) => {
    const cells: MatrixRow["cells"] = {};
    for (const range of track.ranges) {
      for (let frame = range.start; frame <= range.end; frame++) {
        const key = `${track.id}:${frame}`;
        cells[String(frame)] = edits.get(key) ??
          results.get(key) ?? { review: "pending", errorCodes: [] };
      }
    }
    return { id: track.id, label: track.label, cells };
  });
}
