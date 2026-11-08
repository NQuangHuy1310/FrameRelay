import type { CellResult } from "./region-contract";

export type ErrorCodeOption = { code: string; label: string };
export type MatrixRow = {
  id: string;
  label: string;
  cells: Record<string, CellResult | undefined>;
};
