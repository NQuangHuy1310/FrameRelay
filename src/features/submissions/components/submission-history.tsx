"use client";
import { ContentLoading } from "@/shared/components/molecules/content-loading";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/shared/components/ui/button";
import { requestJson } from "@/shared/lib/http-client";
import { submissionPageSchema } from "../schemas";
import { SubmissionList } from "./submission-list";

export function SubmissionHistory({ jobId }: { jobId: string }) {
  const [after, setAfter] = useState<string>();
  const query = useQuery({
    queryKey: ["submissions", "job", jobId, after ?? ""],
    queryFn: () =>
      requestJson(
        `/api/jobs/${jobId}/submissions${after ? `?after=${after}` : ""}`,
        submissionPageSchema,
      ),
  });
  return (
    <section className="form-panel workspace-section">
      <div className="section-heading">
        <h2>Các lượt gửi của Job</h2>
        <Button variant="outline" onClick={() => query.refetch()}>
          Tải lại lượt gửi
        </Button>
      </div>
      {query.isPending ? <ContentLoading label="Đang tải lượt gửi…" /> : null}
      {query.error ? (
        <p role="alert" className="field-error">
          {query.error.message}
        </p>
      ) : null}
      <SubmissionList data={query.data} after={after} onPage={setAfter} />
    </section>
  );
}
