import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { z } from "zod";
import type { jobSummarySchema } from "../../schemas";

type Job = z.infer<typeof jobSummarySchema>;

export function JobList({
  jobs,
  groupId,
  memberNames,
}: {
  jobs: Job[];
  groupId: string;
  memberNames: ReadonlyMap<string, string>;
}) {
  return (
    <ul className="divide-y rounded-lg border">
      {jobs.map((job) => (
        <li key={job.id}>
          <Link
            href={`/groups/${groupId}/jobs/${job.id}`}
            className="flex min-h-20 items-center justify-between gap-4 p-4 transition-colors hover:bg-muted/50 focus-visible:outline-ring"
          >
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-semibold text-primary wrap-anywhere">
                {job.name}
              </p>
              <p className="text-xs text-muted-foreground">
                Frame {job.frameStart}–{job.frameEnd} ·{" "}
                {job.frameEnd - job.frameStart + 1} frame
              </p>
              <p className="text-xs text-muted-foreground wrap-anywhere">
                Annotator: {memberNames.get(job.annotatorMembershipId) ?? "—"} ·
                QC: {memberNames.get(job.qcMembershipId) ?? "—"}
              </p>
            </div>
            <ChevronRight
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
