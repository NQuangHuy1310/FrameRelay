import "server-only";
import { and, eq, gte, inArray, lte } from "drizzle-orm";
import { z } from "zod";
import { requireSession } from "@/features/auth/server/session";
import { readMatrixScope } from "@/features/submissions/server/matrix-scope";
import { getDatabase } from "@/shared/server/db";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { RequestError } from "@/shared/server/errors";
import { MATRIX_LIMITS, parseRegionResponse } from "../region-contract";
import {
  matrixQuerySchema,
  matrixResponseSchema,
  type MatrixQuery,
} from "../schemas";
import { qcCells, qcCellErrors } from "./schema";

export async function getMatrixRegion(
  headers: Headers,
  inputId: unknown,
  input: unknown,
) {
  const { user } = await requireSession(headers);
  const submissionId = z.uuid().parse(inputId);
  const query = matrixQuerySchema.parse(input);
  return getDatabase().transaction(
    async (tx) => {
      const scope = await readMatrixScope(tx, user.id, submissionId, query);
      const ids = scope.tracks.map((track) => track.id);
      const cells = await readCells(tx, submissionId, ids, query);
      const response = { submissionId, query, ...scope, cells };
      if (
        Buffer.byteLength(JSON.stringify(response), "utf8") >
        MATRIX_LIMITS.bytes
      )
        throw new RequestError(
          413,
          "Vùng Matrix vượt 2 MiB. Hãy giảm phạm vi tải.",
        );
      const parsed = matrixResponseSchema.parse(response);
      parseRegionResponse({
        query: { jobId: scope.jobId, ...query },
        tracks: scope.tracks,
        cells: cells.map(({ trackId, frame, result }) => ({
          trackId,
          frame,
          result,
        })),
        nextTrackId: scope.nextTrackId,
      });
      return parsed;
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
}

async function readCells(
  tx: DatabaseTransaction,
  submissionId: string,
  ids: string[],
  query: MatrixQuery,
) {
  if (!ids.length) return [];
  const rows = await tx
    .select()
    .from(qcCells)
    .where(
      and(
        eq(qcCells.submissionId, submissionId),
        inArray(qcCells.trackId, ids),
        gte(qcCells.frame, query.startFrame),
        lte(qcCells.frame, query.endFrame),
      ),
    )
    .orderBy(qcCells.trackId, qcCells.frame)
    .limit(MATRIX_LIMITS.frames * MATRIX_LIMITS.tracks + 1);
  const errors = rows.length
    ? await tx
        .select()
        .from(qcCellErrors)
        .where(
          inArray(
            qcCellErrors.cellId,
            rows.map((row) => row.id),
          ),
        )
        .orderBy(qcCellErrors.code)
        .limit(MATRIX_LIMITS.frames * MATRIX_LIMITS.tracks * 32 + 1)
    : [];
  const codes = new Map<string, string[]>();
  for (const error of errors) {
    const list = codes.get(error.cellId) ?? [];
    list.push(error.code);
    codes.set(error.cellId, list);
  }
  return rows.map((row) => ({
    trackId: row.trackId,
    frame: row.frame,
    result: { review: row.review, errorCodes: codes.get(row.id) ?? [] },
    resolution: row.resolution,
    revision: row.revision,
  }));
}
