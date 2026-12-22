import type { CellResult } from "./region-contract";

export type MatrixCell = CellResult & { revision?: number };

export type ErrorCodeOption = { code: string; label: string };
export type MatrixRow = {
  id: string;
  label: string;
  className?: string;
  editable?: boolean;
  editableFrames?: string[];
  annotations?: Record<string, "draft" | "done" | "submitted">;
  resolutions?: Record<string, "none" | "open" | "fixed" | "verified">;
  cells: Record<string, MatrixCell | undefined>;
};
