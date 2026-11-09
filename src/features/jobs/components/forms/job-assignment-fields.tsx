import { Controller, type Control } from "react-hook-form";
import type { z } from "zod";
import type { GroupDetail } from "@/features/groups/schemas";
import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import type { createJobFormSchema } from "../../schemas";

type Props = {
  control: Control<
    z.input<typeof createJobFormSchema>,
    unknown,
    z.output<typeof createJobFormSchema>
  >;
  group: GroupDetail;
  disabled: boolean;
};

export function JobAssignmentFields({ control, group, disabled }: Props) {
  return (["annotatorId", "qcId"] as const).map((name) => {
    const role = name === "annotatorId" ? "Annotator" : "QC";
    const items = group.members
      .filter((member) =>
        name === "annotatorId" ? member.annotator : member.qc,
      )
      .map((member) => ({ value: member.userId, label: member.name }));
    return (
      <Controller
        key={name}
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={name}>{role} của Job</FieldLabel>
            <Select
              name={field.name}
              items={items}
              value={field.value || null}
              onValueChange={(value) => field.onChange(value ?? "")}
              disabled={disabled || !items.length}
            >
              <SelectTrigger
                id={name}
                ref={field.ref}
                onBlur={field.onBlur}
                className="w-full min-w-0 data-[size=default]:h-11"
                aria-invalid={fieldState.invalid}
                aria-describedby={`${name}-error`}
              >
                <SelectValue
                  placeholder={
                    items.length ? `Chọn ${role}` : `Chưa có ${role} trong nhóm`
                  }
                />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                {items.map((item) => (
                  <SelectItem
                    key={item.value}
                    value={item.value}
                    className="min-h-11"
                  >
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError id={`${name}-error`} errors={[fieldState.error]} />
          </Field>
        )}
      />
    );
  });
}
