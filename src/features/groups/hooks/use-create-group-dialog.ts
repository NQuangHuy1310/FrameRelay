"use client";

import { useState } from "react";
import type { Dialog } from "@base-ui/react/dialog";
import { useCreateGroup } from "./use-create-group";

export function useCreateGroupDialog() {
  const [open, setOpen] = useState(false);
  const state = useCreateGroup();
  function changeOpen(next: boolean) {
    if (state.mutation.isPending) return;
    setOpen(next);
    if (!next) {
      state.form.reset();
      state.mutation.reset();
    }
  }
  const onOpenChange: NonNullable<Dialog.Root.Props["onOpenChange"]> = (
    next,
    details,
  ) => {
    const target = details.event.target;
    if (
      details.reason === "escape-key" &&
      target instanceof Element &&
      target.getAttribute("role") === "combobox"
    ) {
      details.cancel();
      return;
    }
    changeOpen(next);
  };
  return { ...state, open, onOpenChange, close: () => changeOpen(false) };
}
