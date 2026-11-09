import { Input } from "@/shared/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/shared/components/ui/field";
import { useBatchSettings } from "../../hooks/use-batch-settings";
import { CreateFormFooter } from "./create-form-footer";

export function JobBatchSettingsForm({
  jobId,
  qcBatchSize,
  revision,
  onClose,
}: {
  jobId: string;
  qcBatchSize: number;
  revision: number;
  onClose: () => void;
}) {
  const { form, mutation, onSubmit } = useBatchSettings(
    jobId,
    qcBatchSize,
    revision,
    onClose,
  );
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Field data-invalid={!!form.formState.errors.qcBatchSize}>
        <FieldLabel htmlFor="qc-batch-size">Số ID mỗi ngưỡng gửi</FieldLabel>
        <Input
          id="qc-batch-size"
          type="number"
          min={1}
          max={50}
          step={1}
          {...form.register("qcBatchSize", { valueAsNumber: true })}
          disabled={mutation.isPending}
          aria-describedby="qc-batch-size-error"
          aria-invalid={!!form.formState.errors.qcBatchSize}
        />
        <p className="text-xs text-muted-foreground">
          Từ 1 đến 50 ID; mặc định 1 ID.
        </p>
        <FieldError
          id="qc-batch-size-error"
          errors={[form.formState.errors.qcBatchSize]}
        />
      </Field>
      <CreateFormFooter
        label="Lưu ngưỡng"
        pendingLabel="Đang lưu…"
        pending={mutation.isPending}
        error={mutation.error}
        onCancel={onClose}
      />
    </form>
  );
}
