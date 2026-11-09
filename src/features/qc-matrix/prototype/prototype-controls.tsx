import type { RegionQuery } from "../region-contract";
import { defaultScale, type FixtureScale } from "./fixture";

export type PrototypeMode = "ready" | "loading" | "error" | "empty";
type ControlsProps = {
  query: RegionQuery;
  scale: FixtureScale;
  mode: PrototypeMode;
  onWindow: (size: number) => void;
  onScale: (scale: FixtureScale) => void;
  onMode: (mode: PrototypeMode) => void;
};
export function PrototypeControls({
  query,
  scale,
  mode,
  onWindow,
  onScale,
  onMode,
}: ControlsProps) {
  return (
    <div className="matrix-controls">
      <label>
        Cửa sổ frame
        <select
          value={query.endFrame - query.startFrame + 1}
          onChange={(event) => onWindow(Number(event.target.value))}
        >
          <option value="100">100 frame</option>
          <option value="200">200 frame</option>
        </select>
      </label>
      <label>
        Tải giả lập
        <select
          value={scale.totalTracks}
          onChange={(event) =>
            onScale(
              Number(event.target.value) === 200
                ? defaultScale
                : { totalTracks: 2000, totalFrames: 100000 },
            )
          }
        >
          <option value="200">200 Track × 10.000 frame</option>
          <option value="2000">2.000 Track × 100.000 frame</option>
        </select>
      </label>
      <label>
        Trạng thái mô phỏng
        <select
          value={mode}
          onChange={(event) => onMode(event.target.value as PrototypeMode)}
        >
          <option value="ready">Sẵn sàng</option>
          <option value="loading">Đang tải</option>
          <option value="error">Lỗi</option>
          <option value="empty">Rỗng</option>
        </select>
      </label>
    </div>
  );
}

type NavigationProps = {
  query: RegionQuery;
  totalFrames: number;
  nextTrackId: string | null;
  onChange: (query: RegionQuery) => void;
};
export function RegionNavigation({
  query,
  totalFrames,
  nextTrackId,
  onChange,
}: NavigationProps) {
  const size = query.endFrame - query.startFrame + 1;
  function move(direction: number) {
    const start = Math.max(
      0,
      Math.min(totalFrames - size, query.startFrame + direction * size),
    );
    onChange({
      ...query,
      startFrame: start,
      endFrame: Math.min(totalFrames - 1, start + size - 1),
    });
  }
  return (
    <div className="matrix-controls" aria-label="Điều hướng vùng">
      <button disabled={query.startFrame === 0} onClick={() => move(-1)}>
        Frame trước
      </button>
      <button
        disabled={query.endFrame >= totalFrames - 1}
        onClick={() => move(1)}
      >
        Frame tiếp
      </button>
      <button
        disabled={!query.afterTrackId}
        onClick={() => onChange({ ...query, afterTrackId: undefined })}
      >
        Track đầu
      </button>
      <button
        disabled={!nextTrackId}
        onClick={() => onChange({ ...query, afterTrackId: nextTrackId! })}
      >
        Track tiếp
      </button>
    </div>
  );
}
