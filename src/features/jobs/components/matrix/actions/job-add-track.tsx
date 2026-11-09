"use client";

import { useCreateTrack } from "../../../hooks/use-create-track";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/shared/components/ui/field";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/components/ui/dialog";
import type { JobDetails } from "../../../schemas";

export function JobAddTrack({ job }: { job: JobDetails["job"] }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" className="min-h-11" />}>
        <Plus aria-hidden="true" size={16} />
        Thêm ID
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Thêm ID</DialogTitle>
          <DialogDescription>
            Khai báo ID và phạm vi frame tồn tại. ID mới bắt đầu ở trạng thái
            Chưa làm.
          </DialogDescription>
        </DialogHeader>
        {open ? (
          <AddTrackForm job={job} onCreated={() => setOpen(false)} />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function AddTrackForm({
  job,
  onCreated,
}: {
  job: JobDetails["job"];
  onCreated: () => void;
}) {
  const { form, mutation, onSubmit } = useCreateTrack(job, onCreated);
  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <TrackFields form={form} pending={mutation.isPending} job={job} />
      {mutation.error ? (
        <p role="alert" className="text-sm text-destructive">
          {mutation.error.message}
        </p>
      ) : null}
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCreated}
          disabled={mutation.isPending}
        >
          Hủy
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Đang thêm…" : "Thêm ID"}
        </Button>
      </div>
    </form>
  );
}

function TrackFields({
  form,
  pending,
  job,
}: {
  form: ReturnType<typeof useCreateTrack>["form"];
  pending: boolean;
  job: JobDetails["job"];
}) {
  return (
    <>
      <Field>
        <FieldLabel htmlFor="new-track-key">ID</FieldLabel>
        <Input
          id="new-track-key"
          {...form.register("trackKey")}
          disabled={pending}
        />
        <FieldError errors={[form.formState.errors.trackKey]} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field>
          <FieldLabel htmlFor="new-track-start">Frame đầu</FieldLabel>
          <Input
            id="new-track-start"
            type="number"
            min={job.frameStart}
            max={job.frameEnd}
            {...form.register("start", { valueAsNumber: true })}
            disabled={pending}
          />
          <FieldError errors={[form.formState.errors.start]} />
        </Field>
        <Field>
          <FieldLabel htmlFor="new-track-end">Frame cuối</FieldLabel>
          <Input
            id="new-track-end"
            type="number"
            min={job.frameStart}
            max={job.frameEnd}
            {...form.register("end", { valueAsNumber: true })}
            disabled={pending}
          />
          <FieldError errors={[form.formState.errors.end]} />
        </Field>
      </div>
    </>
  );
}
