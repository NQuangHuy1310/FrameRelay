"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { z } from "zod";
import type { GroupDetail } from "@/features/groups/schemas";
import { Button } from "@/shared/components/ui/button";
import { requestJson } from "@/shared/lib/http-client";
import { createJobSchema } from "../schemas";
import { jobKeys } from "../hooks/queries";
import { JobFields } from "./job-fields";

export function CreateJobForm({ group }: { group: GroupDetail }) {
  const cache = useQueryClient();
  const router = useRouter();
  const form = useForm<
    z.input<typeof createJobSchema>,
    unknown,
    z.output<typeof createJobSchema>
  >({
    resolver: zodResolver(createJobSchema),
    defaultValues: {
      name: "",
      frameStart: 0,
      frameEnd: 0,
      annotatorId: "",
      qcId: "",
    },
  });
  const mutation = useMutation({
    mutationFn: (values: z.output<typeof createJobSchema>) =>
      requestJson(
        `/api/groups/${group.groupId}/jobs`,
        z.object({ id: z.uuid() }),
        {
          method: "POST",
          body: JSON.stringify(values),
        },
      ),
    onSuccess: async ({ id }) => {
      await cache.invalidateQueries({ queryKey: jobKeys.group(group.groupId) });
      await cache.invalidateQueries({ queryKey: ["groups", group.groupId] });
      router.push(`/jobs/${id}`);
    },
  });
  return (
    <section className="form-panel">
      <h2>Tạo Job</h2>
      <p className="intro">
        Gán hai người khác nhau. Sau khi có Job, role và cặp được giữ nguyên
        trong MVP.
      </p>
      <form
        className="stack-form"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
        noValidate
      >
        <JobFields
          register={form.register}
          errors={form.formState.errors}
          group={group}
        />
        {mutation.error ? (
          <p role="alert" className="field-error">
            {mutation.error.message}
          </p>
        ) : null}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Đang tạo…" : "Tạo Job"}
        </Button>
      </form>
    </section>
  );
}
