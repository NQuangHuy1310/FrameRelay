"use client";

import type { Ref } from "react";
import { MultiSelect } from "@/shared/components/molecules/multi-select";
import { useMemberPicker } from "../hooks/use-member-picker";

type Props = {
  id: string;
  inputRef: Ref<HTMLInputElement>;
  value: string[];
  excludedEmails: string[];
  unavailableEmails?: string[];
  excludedRole: string;
  onTransfer: (email: string) => void;
  onChange: (emails: string[]) => void;
  onBlur: () => void;
  disabled: boolean;
  error?: string;
};

export function MemberMultiSelect(props: Props) {
  const state = useMemberPicker(props);
  return (
    <MultiSelect
      options={state.options}
      value={props.value}
      onValueChange={state.onValueChange}
      addLabel={`Thêm ${props.id === "annotatorEmails" ? "Annotator" : "QC"}`}
      placeholder={`Chọn ${props.id === "annotatorEmails" ? "Annotator" : "QC"}…`}
      selectedLabels={state.selectedLabels}
      search={state.search}
      onSearchChange={state.setSearch}
      disabled={props.disabled}
      maxSelected={50}
      status={state.status}
      onRetry={state.onRetry}
      inputProps={{
        id: props.id,
        ref: props.inputRef,
        onBlur: props.onBlur,
        maxLength: 100,
        type: "search",
        autoComplete: "off",
        autoCorrect: "off",
        autoCapitalize: "none",
        spellCheck: false,
        name: "member-picker-search",
        "aria-label": `Tìm ${props.id === "annotatorEmails" ? "Annotator" : "QC"} theo tên hoặc email`,
        "aria-invalid": !!props.error,
        "aria-describedby": `${props.id}-hint ${props.id}-error`,
      }}
    />
  );
}
