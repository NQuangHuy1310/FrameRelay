"use client";
import { Plus, X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import { useCreateGroupDialog } from "../hooks/use-create-group-dialog";
import { CreateGroupForm } from "./create-group-form";

export function CreateGroupDialog() {
  const state = useCreateGroupDialog();
  return (
    <Dialog open={state.open} onOpenChange={state.onOpenChange}>
      <DialogTrigger render={<Button className="min-h-11 px-4" />}>
        <Plus aria-hidden="true" />
        Tạo nhóm
      </DialogTrigger>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl"
        showCloseButton={false}
      >
        <Button
          type="button"
          aria-label="Đóng"
          variant="ghost"
          size="icon"
          className="absolute top-1 right-1 size-11"
          disabled={state.mutation.isPending}
          onClick={state.close}
        >
          <X aria-hidden="true" />
        </Button>
        <DialogHeader className="pr-10">
          <DialogTitle>Tạo nhóm mới</DialogTitle>
          <DialogDescription>
            Tạo không gian cộng tác và phân vai cho đội ngũ Annotation &amp; QC.
          </DialogDescription>
        </DialogHeader>
        <CreateGroupForm {...state} onCancel={state.close} />
      </DialogContent>
    </Dialog>
  );
}
