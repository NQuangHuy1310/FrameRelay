"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Button } from "@/shared/components/ui/button";
import { requestJson } from "@/shared/lib/http-client";
import { createGroupSchema, groupIdSchema } from "../schemas";
import { groupKeys } from "../hooks/queries";
import { z } from "zod";

export function CreateGroupForm() {
  const router = useRouter();
  const cache = useQueryClient();
  const form = useForm({
    resolver: zodResolver(createGroupSchema),
    defaultValues: { name: "" },
  });
  const mutation = useMutation({
    mutationFn: (values: z.infer<typeof createGroupSchema>) =>
      requestJson("/api/groups", z.object({ id: groupIdSchema }), {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: async ({ id }) => {
      await cache.invalidateQueries({ queryKey: groupKeys.all });
      router.push(`/groups/${id}`);
    },
  });
  return (
    <section className="form-panel">
      <h2>Tạo nhóm mới</h2>
      <form
        className="stack-form"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
        noValidate
      >
        <label htmlFor="group-name">Tên nhóm</label>
        <input
          id="group-name"
          maxLength={100}
          {...form.register("name")}
          aria-invalid={!!form.formState.errors.name}
          aria-describedby="group-name-error"
        />
        <span id="group-name-error" role="alert" className="field-error">
          {form.formState.errors.name?.message}
        </span>
        {mutation.error ? (
          <p role="alert" className="field-error">
            {mutation.error.message}
          </p>
        ) : null}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Đang tạo…" : "Tạo nhóm"}
        </Button>
      </form>
    </section>
  );
}
