"use client";

import { useMemo, useRef, useState } from "react";
import type { GridApi } from "ag-grid-community";
import { MatrixGrid } from "../components/matrix-grid";
import type { CellResult, RegionQuery } from "../region-contract";
import {
  createFixture,
  createRows,
  defaultScale,
  initialQuery,
  errorCatalog,
} from "./fixture";
import type { MatrixRow } from "../matrix-types";
import "./prototype.css";

import {
  PrototypeControls,
  RegionNavigation,
  type PrototypeMode,
} from "./prototype-controls";
export function MatrixPrototypePage() {
  const [query, setQuery] = useState(initialQuery);
  const [scale, setScale] = useState(defaultScale);
  const [mode, setMode] = useState<PrototypeMode>("ready");
  const [message, setMessage] = useState("Chưa có chỉnh sửa");
  const [edits] = useState(() => new Map<string, CellResult>());
  const api = useRef<GridApi<MatrixRow> | null>(null);
  const region = useMemo(() => createFixture(query, scale), [query, scale]);
  const rows = useMemo(() => createRows(region, edits), [region, edits]);
  function changeRegion(next: RegionQuery) {
    api.current?.stopEditing(true);
    setQuery(next);
    setMessage("Đã đổi vùng; focus về ô frame đầu tiên khi bảng sẵn sàng.");
  }
  return (
    <section className="matrix-prototype">
      <h1>QC Matrix · Prototype M08</h1>
      <p>
        Dữ liệu giả lập · chỉ giữ trong bộ nhớ · tải lại trang sẽ mất chỉnh sửa.
        Không có DB hay phân quyền.
      </p>
      <p>
        Enter/F2 mở editor · Space chọn · ↑/↓ đổi mã · Enter lưu · Escape hủy ·
        Tab/Shift+Tab lưu và chuyển ô.
      </p>
      <PrototypeControls
        query={query}
        scale={scale}
        mode={mode}
        onWindow={(size) => {
          changeRegion({ ...query, startFrame: 0, endFrame: size - 1 });
        }}
        onScale={(next) => {
          api.current?.stopEditing(true);
          setScale(next);
          changeRegion({
            ...query,
            afterTrackId: undefined,
            startFrame: 0,
            endFrame: 99,
          });
        }}
        onMode={(next) => {
          api.current?.stopEditing(true);
          setMode(next);
        }}
      />
      <RegionNavigation
        query={query}
        totalFrames={scale.totalFrames}
        nextTrackId={region.nextTrackId}
        onChange={changeRegion}
      />
      <p role="status">{message}</p>
      <p data-testid="region-summary">
        {rows.length} Track · {query.startFrame}–{query.endFrame} ·{" "}
        {region.cells.length} kết quả thưa ·{" "}
        {new TextEncoder().encode(JSON.stringify(region)).byteLength} byte
      </p>
      {mode === "loading" ? (
        <p role="status">Đang tải vùng Matrix… (mô phỏng)</p>
      ) : null}
      {mode === "error" ? (
        <div role="alert">
          Không tải được vùng Matrix.{" "}
          <button onClick={() => setMode("ready")}>Thử lại</button>
        </div>
      ) : null}
      {mode === "empty" ? (
        <p>Không có Track trong vùng này (mô phỏng).</p>
      ) : null}
      {mode === "ready" ? (
        <MatrixGrid
          key={JSON.stringify(query)}
          catalog={errorCatalog}
          rows={rows}
          start={query.startFrame}
          end={query.endFrame}
          onReady={(grid) => {
            api.current = grid;
          }}
          onCommit={(track, frame, result) => {
            edits.set(`${track}:${frame}`, result);
            setMessage(`Đã commit ${track} / ${frame} trong bộ nhớ`);
          }}
        />
      ) : null}
      <p>
        — Không tồn tại · ○ Chưa QC · ✓ Đã QC không lỗi · ! Có mã lỗi. Đây là
        trạng thái thử kỹ thuật, chưa có workflow Fixed.
      </p>
    </section>
  );
}
