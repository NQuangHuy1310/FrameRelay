"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/shared/components/ui/button";
import { requestJson } from "@/shared/lib/http-client";
import { submissionPageSchema, type submissionStatusSchema } from "../schemas";
import { SUBMISSION_LABELS } from "../labels";
import { SubmissionList } from "./submission-list";
import type { z } from "zod";

export function InboxPage() {
  const [mode, setMode] = useState<"inbox" | "sent">("inbox");
  const [status, setStatus] = useState<"" | z.infer<typeof submissionStatusSchema>>("");
  const [after, setAfter] = useState<string>();
  const params = new URLSearchParams({ mode });
  if (status) params.set("status", status);
  if (after) params.set("after", after);
  const query = useQuery({ queryKey: ["submissions", mode, status, after ?? ""],
    queryFn: () => requestJson(`/api/submissions?${params}`, submissionPageSchema) });
  return <section className="form-panel">
    <p className="eyebrow">PHỐI HỢP QUA HTTP</p><h1>Hàng đợi QC</h1>
    <div className="role-controls">
      <Button variant="outline" aria-pressed={mode === "inbox"} onClick={() => { setMode("inbox"); setAfter(undefined); }}>Cần tôi kiểm tra</Button>
      <Button variant="outline" aria-pressed={mode === "sent"} onClick={() => { setMode("sent"); setAfter(undefined); }}>Tôi đã gửi</Button>
      <Button variant="outline" onClick={() => query.refetch()}>Tải lại</Button>
    </div>
    <div className="stack-form">
      <label htmlFor="inbox-status">Lọc trạng thái</label>
      <select id="inbox-status" value={status} onChange={(event) => { setStatus(event.target.value as typeof status); setAfter(undefined); }}>
        <option value="">Tất cả trạng thái</option>
        {Object.entries(SUBMISSION_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </div>
    {query.isPending ? <p role="status">Đang tải lượt gửi…</p> : null}
    {query.error ? <p role="alert" className="field-error">{query.error.message}</p> : null}
    <SubmissionList data={query.data} after={after} onPage={setAfter} />
  </section>;
}
