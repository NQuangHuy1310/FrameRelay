import { Button } from "@/shared/components/ui/button";
import { FieldError } from "@/shared/components/ui/field";

type Props = {
  pending: boolean;
  error: Error | null;
  label: string;
  pendingLabel?: string;
  disabled?: boolean;
  onCancel: () => void;
};

export function CreateFormFooter({
  pending,
  error,
  label,
  pendingLabel = "Đang tạo…",
  disabled,
  onCancel,
}: Props) {
  return (
    <>
      {error ? <FieldError>{error.message}</FieldError> : null}
      <div className="flex justify-end gap-3 border-t pt-4">
        <Button
          className="min-h-11"
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={pending}
        >
          Hủy
        </Button>
        <Button
          className="min-h-11"
          type="submit"
          disabled={pending || disabled}
        >
          {pending ? pendingLabel : label}
        </Button>
      </div>
    </>
  );
}
