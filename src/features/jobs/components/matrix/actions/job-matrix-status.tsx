import type { JobMatrixModel } from "../../../hooks/use-job-matrix";
import { JobMatrixFeedback } from "./job-matrix-feedback";

export function JobMatrixStatus({ matrix }: { matrix: JobMatrixModel }) {
  const { query, feedback } = matrix;
  if (!query.data || query.error) return null;
  if (feedback)
    return (
      <JobMatrixFeedback
        feedback={feedback}
        onDismiss={matrix.dismiss}
        onReload={matrix.reload}
        reloading={query.isFetching}
      />
    );
  return null;
}
