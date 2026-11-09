"use client";
import Link from "next/link";
import type { GroupDetail } from "@/features/groups/schemas";
import { CreateFormFooter } from "./create-form-footer";
import { useCreateJob } from "../../hooks/use-create-job";
import { JobFields } from "./job-fields";

export function CreateJobForm({
  group,
  taskId,
  onCancel,
}: {
  group: GroupDetail;
  taskId: string;
  onCancel: () => void;
}) {
  const { form, mutation, onSubmit } = useCreateJob(group.groupId, taskId);
  const hasPair =
    group.members.some((member) => member.annotator) &&
    group.members.some((member) => member.qc);
  return (
    <div className="min-w-0 space-y-4 pt-2">
      {!hasPair ? (
        <p className="text-sm">
          Nhóm cần có Annotator và QC trước khi gán Job.{" "}
          <Link
            className="text-primary underline"
            href={`/groups/${group.groupId}/members`}
          >
            Chọn thành viên
          </Link>
        </p>
      ) : null}
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <fieldset disabled={mutation.isPending} className="min-w-0 space-y-4">
          <JobFields
            register={form.register}
            control={form.control}
            errors={form.formState.errors}
            group={group}
            disabled={mutation.isPending}
          />
        </fieldset>
        <CreateFormFooter
          pending={mutation.isPending}
          error={mutation.error}
          label="Tạo Job"
          disabled={!hasPair}
          onCancel={onCancel}
        />
      </form>
    </div>
  );
}
