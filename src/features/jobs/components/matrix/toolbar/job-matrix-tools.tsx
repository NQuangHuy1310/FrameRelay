import { JobActivityDialog } from "@/features/activity/components/job-activity-dialog";
import type { JobMatrixModel } from "../../../hooks/use-job-matrix";
import { JobBatchSettings } from "../actions/job-batch-settings";

export function JobMatrixTools({
  matrix,
  jobId,
}: {
  matrix: JobMatrixModel;
  jobId: string;
}) {
  const { data, error } = matrix.query;
  if (!data || error) return null;
  return (
    <>
      <span className="job-matrix-action-separator" aria-hidden="true" />
      {data.isOwner ? (
        <JobBatchSettings
          jobId={jobId}
          qcBatchSize={data.qcBatchSize}
          revision={data.workflowRevision}
        />
      ) : null}
      <JobActivityDialog jobId={jobId} />
    </>
  );
}
