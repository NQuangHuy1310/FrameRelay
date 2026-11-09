import type { EditableCallbackParams } from "ag-grid-community";
import type { MatrixRow } from "./matrix-types";
import { describe, expect, it } from "vitest";
import { cellLabel, matrixCellClass, matrixColumns } from "./matrix-columns";

describe("Matrix presentation", () => {
  it("adds pinned ID/Class and actual frame numbers for the Job view", () => {
    const columns = matrixColumns({
      start: 100,
      end: 102,
      catalog: [],
      readOnly: true,
      presentation: "spreadsheet",
    });
    expect(
      columns.slice(0, 2).map(({ field, pinned }) => [field, pinned]),
    ).toEqual([
      ["label", "left"],
      ["className", "left"],
    ]);
    expect(columns.slice(2).map(({ headerName }) => headerName)).toEqual([
      "100",
      "101",
      "102",
    ]);
  });
  it("hides Class when requested by the Job workspace", () => {
    const columns = matrixColumns({
      start: 0,
      end: 1,
      catalog: [],
      readOnly: true,
      presentation: "spreadsheet",
      hideClass: true,
    });
    expect(columns.map((column) => column.colId)).toEqual(["track", "0", "1"]);
  });
  it("keeps pending, absent, clear and errors distinct", () => {
    const values = [
      undefined,
      { review: "pending" as const, errorCodes: [] },
      { review: "reviewed" as const, errorCodes: [] },
      { review: "reviewed" as const, errorCodes: ["K", "P"] },
    ];
    expect(values.map((value) => cellLabel(value, true))).toEqual([
      "",
      "○",
      "✓",
      "KP",
    ]);
    expect(values.map(matrixCellClass)).toEqual([
      "",
      "matrix-pending",
      "matrix-clear",
      "matrix-multiple",
    ]);
  });
  it("only unlocks absent cells explicitly and never overrides readOnly", () => {
    const params = {
      data: { id: "track", label: "1", cells: {} },
    } as EditableCallbackParams<MatrixRow>;
    const editable = (readOnly: boolean, allowAbsentDrafts: boolean) => {
      const column = matrixColumns({
        start: 0,
        end: 0,
        catalog: [],
        presentation: "spreadsheet",
        readOnly,
        allowAbsentDrafts,
      })[2];
      if (typeof column.editable !== "function")
        throw new Error("Expected editable callback");
      return column.editable(params);
    };
    expect(editable(false, false)).toBe(false);
    expect(editable(false, true)).toBe(true);
    expect(editable(true, true)).toBe(false);
  });
});
