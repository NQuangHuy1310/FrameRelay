"use client";
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
} from "@/shared/components/ui/field";
import { MemberMultiSelect } from "./member-multi-select";

export type MemberSelection = { annotatorEmails: string[]; qcEmails: string[] };
type Props = {
  value: MemberSelection;
  compact?: boolean;
  onChange: (value: MemberSelection) => void;
  disabled: boolean;
  errors?: Partial<Record<keyof MemberSelection, string>>;
  excludedEmails?: string[];
};

export function MemberSelectionFields({
  value,
  onChange,
  disabled,
  errors,
  compact = false,
  excludedEmails = [],
}: Props) {
  function transfer(name: keyof MemberSelection, email: string) {
    const other = name === "annotatorEmails" ? "qcEmails" : "annotatorEmails";
    onChange({
      ...value,
      [other]: value[other].filter((item) => item !== email),
      [name]: [...new Set([...value[name], email])],
    });
  }
  return (
    <div className={compact ? "space-y-3" : "space-y-5"}>
      {(["annotatorEmails", "qcEmails"] as const).map((name) => {
        const isAnnotator = name === "annotatorEmails";
        return (
          <Field key={name} data-invalid={!!errors?.[name]}>
            <FieldLabel htmlFor={name}>
              {isAnnotator ? "Annotator" : "QC"}
            </FieldLabel>
            <MemberMultiSelect
              id={name}
              inputRef={null}
              value={value[name]}
              disabled={disabled}
              excludedEmails={
                value[isAnnotator ? "qcEmails" : "annotatorEmails"]
              }
              excludedRole={isAnnotator ? "QC" : "Annotator"}
              unavailableEmails={excludedEmails}
              onTransfer={(email) => transfer(name, email)}
              onChange={(emails) => onChange({ ...value, [name]: emails })}
              onBlur={() => {}}
              error={errors?.[name]}
            />
            <FieldDescription id={`${name}-hint`}>
              {value[name].length}/50 thành viên
            </FieldDescription>
            <FieldError id={`${name}-error`}>{errors?.[name]}</FieldError>
          </Field>
        );
      })}
    </div>
  );
}
