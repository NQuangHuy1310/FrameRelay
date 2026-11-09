import type { CellResult } from "./region-contract";

export type ErrorCodeOption = { code: string; label: string };
export type MatrixRow = {
  id: string;
  label: string;
  className?: string;
  editable?: boolean;
  resolutions?: Record<string, "none" | "open" | "fixed" | "verified">;
  cells: Record<string, CellResult | undefined>;
};
