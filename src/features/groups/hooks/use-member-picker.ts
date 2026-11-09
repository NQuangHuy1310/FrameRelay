"use client";

import { useState } from "react";
import { useMemberOptions } from "./use-member-options";

type MemberPickerOptions = {
  id: string;
  value: string[];
  excludedEmails: string[];
  unavailableEmails?: string[];
  excludedRole: string;
  disabled: boolean;
  onTransfer: (email: string) => void;
  onChange: (emails: string[]) => void;
};

export function useMemberPicker(props: MemberPickerOptions) {
  const [search, setSearch] = useState("");
  const query = useMemberOptions();
  const term = search.trim().toLocaleLowerCase("vi-VN");
  const users = (query.data ?? [])
    .filter((user) => !props.unavailableEmails?.includes(user.email))
    .filter((user) =>
      `${user.name} ${user.email}`.toLocaleLowerCase("vi-VN").includes(term),
    );
  const excluded = new Set(props.excludedEmails);
  const options = users.map((user) => ({
    value: user.email,
    label: user.name,
    description: user.email,
    statusLabel: excluded.has(user.email) ? props.excludedRole : undefined,
    disabledReason: excluded.has(user.email)
      ? `Đã chọn làm ${props.excludedRole}`
      : undefined,
    action:
      excluded.has(user.email) && props.value.length < 50 && !props.disabled
        ? {
            label: `Chuyển sang ${props.id === "annotatorEmails" ? "Annotator" : "QC"}`,
            onClick: () => props.onTransfer(user.email),
          }
        : undefined,
  }));
  return {
    search,
    setSearch,
    options,
    selectedLabels: Object.fromEntries(
      (query.data ?? []).map((user) => [user.email, user.name]),
    ),
    onValueChange: (values: string[]) =>
      props.onChange(values.filter((email) => !excluded.has(email))),
    status: memberSearchMessage(query, options.length),
    onRetry: query.error ? () => void query.refetch() : undefined,
  };
}

function memberSearchMessage(
  query: ReturnType<typeof useMemberOptions>,
  count: number,
) {
  if (query.isPending) return "Đang tải tài khoản…";
  if (query.error) return "Không thể tải tài khoản. Vui lòng thử lại.";
  if (!count)
    return "Không tìm thấy tài khoản. Hiện chưa hỗ trợ thêm tài khoản mới tại đây.";
}
