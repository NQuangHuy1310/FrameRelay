import "server-only";
import { inArray } from "drizzle-orm";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { MATRIX_LIMITS } from "../region-contract";
import { qcCellErrors } from "./schema";

export async function readCellErrors(tx: DatabaseTransaction, ids: string[]) {
  const codes = new Map<string, string[]>();
  if (!ids.length) return codes;
  const errors = await tx
    .select()
    .from(qcCellErrors)
    .where(inArray(qcCellErrors.cellId, ids))
    .orderBy(qcCellErrors.code)
    .limit(MATRIX_LIMITS.frames * MATRIX_LIMITS.tracks * 32 + 1);
  for (const error of errors) {
    const list = codes.get(error.cellId) ?? [];
    list.push(error.code);
    codes.set(error.cellId, list);
  }
  return codes;
}
