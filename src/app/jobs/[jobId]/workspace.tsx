"use client";
import { useJob } from "@/features/jobs/hooks/queries";
import { JobPage } from "@/features/jobs/components/job-page";
import { SubmissionForm } from "@/features/submissions/components/submission-form";

export function JobWorkspace({ jobId }: { jobId: string }) {
  const query = useJob(jobId);
  return <JobPage jobId={jobId}>{query.data?.isAnnotator ? <SubmissionForm jobId={jobId} /> : null}</JobPage>;
}
