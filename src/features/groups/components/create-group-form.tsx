"use client";
import { Controller } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/shared/components/ui/field";
import { DialogFooter } from "@/shared/components/ui/dialog";
import { useCreateGroup, useInitialMembers } from "../hooks/use-create-group";
import { MemberMultiSelect } from "./member-multi-select";

type CreateGroupState = ReturnType<typeof useCreateGroup>;

export function CreateGroupForm({
  form,
  mutation,
  onSubmit,
  onCancel,
}: CreateGroupState & { onCancel: () => void }) {
  return (
    <form className="space-y-6 pt-2" onSubmit={onSubmit} noValidate>
      <FieldSet disabled={mutation.isPending} className="min-w-0 gap-6">
        <GroupNameField form={form} />
        <InitialMemberFields form={form} disabled={mutation.isPending} />
      </FieldSet>
      {mutation.error ? (
        <FieldError>{mutation.error.message}</FieldError>
      ) : null}
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          disabled={mutation.isPending}
          onClick={onCancel}
        >
          Hủy
        </Button>
        <Button
          type="submit"
          className="min-h-11"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? "Đang tạo…" : "Tạo nhóm"}
        </Button>
      </DialogFooter>
    </form>
  );
}

function InitialMemberFields({
  form,
  disabled,
}: Pick<CreateGroupState, "form"> & { disabled: boolean }) {
  const { annotators, reviewers, transferToAnnotator, transferToQc } =
    useInitialMembers(form);
  return (
    <FieldSet className="min-w-0 gap-5 border-t pt-5">
      <FieldLegend variant="label" className="float-left mb-0">
        Thành viên ban đầu · Tùy chọn
      </FieldLegend>
      <FieldDescription>
        Mỗi thành viên đảm nhận một vai trò: Annotator hoặc QC.
      </FieldDescription>
      <FieldGroup className="gap-6">
        <InitialMemberField
          form={form}
          disabled={disabled}
          name="annotatorEmails"
          label="Annotator"
          excludedEmails={reviewers}
          excludedRole="QC"
          onTransfer={transferToAnnotator}
        />
        <InitialMemberField
          form={form}
          disabled={disabled}
          name="qcEmails"
          label="QC"
          excludedEmails={annotators}
          excludedRole="Annotator"
          onTransfer={transferToQc}
        />
      </FieldGroup>
    </FieldSet>
  );
}

function GroupNameField({ form }: Pick<CreateGroupState, "form">) {
  return (
    <Controller
      name="name"
      control={form.control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className="gap-2.5">
          <FieldLabel htmlFor="group-name" require>
            Tên nhóm
          </FieldLabel>
          <Input
            {...field}
            id="group-name"
            aria-label="Tên nhóm"
            aria-required="true"
            autoFocus
            maxLength={100}
            placeholder="Ví dụ: Annotation · Đội A"
            className="h-11"
            aria-invalid={fieldState.invalid}
            aria-describedby="group-name-hint group-name-error"
            autoComplete="false"
          />
          <FieldDescription id="group-name-hint">
            Đặt tên để các thành viên dễ nhận diện nhóm.
          </FieldDescription>
          <FieldError id="group-name-error" errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}

type InitialMemberFieldProps = Pick<CreateGroupState, "form"> & {
  name: "annotatorEmails" | "qcEmails";
  label: string;
  excludedEmails: string[];
  excludedRole: string;
  onTransfer: (email: string) => void;
  disabled: boolean;
};

function InitialMemberField({
  form,
  name,
  label,
  ...picker
}: InitialMemberFieldProps) {
  return (
    <Controller
      name={name}
      control={form.control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className="gap-2.5">
          <FieldLabel htmlFor={name}>Email {label}</FieldLabel>
          <MemberMultiSelect
            {...picker}
            id={name}
            value={field.value ?? []}
            onChange={field.onChange}
            inputRef={field.ref}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
          <FieldDescription id={`${name}-hint`}>
            {field.value?.length ?? 0}/50 thành viên
          </FieldDescription>
          <FieldError id={`${name}-error`} errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}
