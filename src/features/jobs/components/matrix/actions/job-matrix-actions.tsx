import { BadgeCheck, Wrench } from "lucide-react";
import { Fragment } from "react";
import type { JobMatrixModel } from "../../../hooks/use-job-matrix";
import { JobMatrixNavigationButton } from "../toolbar/job-matrix-navigation-button";
import { JobTrackCompletion } from "./job-track-completion";

type Props = { matrix: JobMatrixModel };

export function JobMatrixActions({ matrix }: Props) {
  const { query, selectedTrack, selectedCell, busy } = matrix;
  if (!query.data || query.error || matrix.feedback) return null;
  const corrections = [
    {
      id: "fix",
      label: `Đã sửa frame ${selectedCell?.frame}`,
      icon: Wrench,
      visible:
        query.data.isAnnotator &&
        selectedTrack?.reviewOpen &&
        selectedCell?.resolution === "open",
      onClick: () => matrix.correct("fix"),
    },
    {
      id: "verify",
      label: `Xác nhận đã sửa frame ${selectedCell?.frame}`,
      icon: BadgeCheck,
      visible:
        query.data.isQc &&
        selectedTrack?.reviewOpen &&
        selectedCell?.resolution === "fixed",
      onClick: () => matrix.correct("verify"),
    },
  ];
  const actions = [
    ...corrections.map(({ id, visible, ...props }) => ({
      id,
      visible,
      content: (
        <JobMatrixNavigationButton
          {...props}
          busy={matrix.cellMutation.isPending}
          disabled={busy}
        />
      ),
    })),
    {
      id: "send",
      visible: query.data.isAnnotator && !!selectedTrack,
      content: <JobTrackCompletion matrix={matrix} />,
    },
  ];
  return actions
    .filter((action) => action.visible)
    .map((action) => <Fragment key={action.id}>{action.content}</Fragment>);
}
