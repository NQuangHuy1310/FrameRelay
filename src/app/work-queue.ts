import "server-only";
import { workSummaryCtes } from "@/features/qc-matrix/server/work-queue-contract";
import { listWorkQueue } from "@/features/submissions/server/work-queue-service";

export function getWorkQueue(headers: Headers, input: unknown) {
  return listWorkQueue(headers, input, workSummaryCtes);
}
