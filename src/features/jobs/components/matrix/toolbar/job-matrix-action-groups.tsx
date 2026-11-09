import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { JobActivityDialog } from "@/features/activity/components/job-activity-dialog";
import type { JobDetails } from "../../../schemas";
import type { JobMatrixModel } from "../../../hooks/use-job-matrix";
import { JOB_MATRIX_FRAME_WINDOW } from "../../../const/job-matrix";
import { JobAddTrack } from "../actions/job-add-track";
import { JobBatchSettings } from "../actions/job-batch-settings";
import { JobMatrixActions } from "../actions/job-matrix-actions";
import { JobMatrixNavigationButton } from "./job-matrix-navigation-button";
import { JobMatrixLegendPopover } from "./job-matrix-legend-popover";

type Action = { id: string; visible: boolean; content: ReactNode };
type ActionGroup = { id: string; label: string; actions: Action[] };

export function jobMatrixActionGroups(
  job: JobDetails["job"],
  matrix: JobMatrixModel,
): ActionGroup[] {
  return [
    navigationGroup(job, matrix),
    toolsGroup(job, matrix),
    workGroup(job, matrix),
  ];
}

function navigationGroup(
  job: JobDetails["job"],
  matrix: JobMatrixModel,
): ActionGroup {
  const navigation = [
    {
      id: "previous",
      label: "Frame trước",
      icon: ChevronLeft,
      disabled: matrix.start === job.frameStart,
      onClick: () =>
        matrix.onFrame(
          Math.max(job.frameStart, matrix.start - JOB_MATRIX_FRAME_WINDOW),
        ),
    },
    {
      id: "next",
      label: "Frame tiếp",
      icon: ChevronRight,
      disabled: matrix.end === job.frameEnd,
      onClick: () => matrix.onFrame(matrix.end + 1),
    },
  ];
  return {
    id: "navigation",
    label: "Điều hướng frame",
    actions: navigation.map(({ id, ...props }) => ({
      id,
      visible: true,
      content: <JobMatrixNavigationButton {...props} />,
    })),
  };
}

function toolsGroup(
  job: JobDetails["job"],
  matrix: JobMatrixModel,
): ActionGroup {
  const { data, error } = matrix.query;
  const available = !!data && !error;
  return {
    id: "tools",
    label: "Công cụ bảng",
    actions: [
      {
        id: "legend",
        visible: true,
        content: <JobMatrixLegendPopover catalog={data?.catalog ?? []} />,
      },
      {
        id: "history",
        visible: available,
        content: <JobActivityDialog jobId={job.id} />,
      },
      {
        id: "settings",
        visible: available && !!data?.isOwner,
        content: (
          <JobBatchSettings
            jobId={job.id}
            qcBatchSize={data?.qcBatchSize ?? 1}
            revision={data?.workflowRevision ?? 1}
          />
        ),
      },
    ],
  };
}

function workGroup(
  job: JobDetails["job"],
  matrix: JobMatrixModel,
): ActionGroup {
  const { data, error } = matrix.query;
  const available = !!data && !error;
  return {
    id: "work",
    label: "Thao tác Annotation và QC",
    actions: [
      {
        id: "add",
        visible: available && !!data?.isAnnotator,
        content: <JobAddTrack job={job} />,
      },
      {
        id: "workflow",
        visible:
          available &&
          !matrix.feedback &&
          (!!data?.isAnnotator ||
            (!!data?.isQc &&
              matrix.selectedCell?.resolution === "fixed" &&
              !!matrix.selectedTrack?.reviewOpen)),
        content: <JobMatrixActions matrix={matrix} />,
      },
    ],
  };
}
