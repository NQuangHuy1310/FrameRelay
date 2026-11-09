"use client";

import { useState } from "react";
import { Users, X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import type { GroupDetail } from "../schemas";
import { AddMemberForm } from "./add-member-form";
import { MemberRow } from "./member-row";

export function GroupMembersDialog({ group }: { group: GroupDetail }) {
  const [open, setOpen] = useState(false);
  const zoom =
    open && typeof window !== "undefined"
      ? Number.parseFloat(getComputedStyle(document.body).zoom) || 1
      : 1;
  const shortViewport =
    open && typeof window !== "undefined" && window.innerHeight / zoom < 500;
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" className="min-h-11" />}>
        <Users aria-hidden="true" /> Thành viên nhóm
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="flex h-[min(52rem,calc(100dvh-2rem))] max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-6xl"
        style={
          open && typeof window !== "undefined"
            ? {
                maxHeight: window.innerHeight / zoom - 32,
              }
            : undefined
        }
      >
        <DialogHeader className="relative z-10 shrink-0 border-b bg-popover p-5 pr-16 sm:p-6 sm:pr-16">
          <DialogTitle className="text-xl font-semibold">
            Thành viên nhóm
          </DialogTitle>
          <DialogDescription className="wrap-anywhere">
            {group.name} · {group.members.length} thành viên.
          </DialogDescription>
          <DialogClose
            render={
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-3 top-3 min-h-11 min-w-11"
              />
            }
            aria-label="Đóng thành viên nhóm"
          >
            <X aria-hidden="true" />
          </DialogClose>
        </DialogHeader>
        <MembersContent group={group} shortViewport={shortViewport} />
      </DialogContent>
    </Dialog>
  );
}

function MembersContent({
  group,
  shortViewport,
}: {
  group: GroupDetail;
  shortViewport: boolean;
}) {
  return (
    <div
      className={`grid min-h-0 min-w-0 flex-1 gap-5 overflow-hidden p-5 sm:p-6 ${group.isOwner ? "grid-rows-[minmax(0,1fr)_auto] min-[1051px]:grid-cols-[minmax(0,1fr)_22rem] min-[1051px]:grid-rows-[minmax(0,1fr)]" : "grid-rows-[minmax(0,1fr)]"}`}
    >
      <section
        aria-label="Danh sách thành viên"
        tabIndex={0}
        className="min-h-0 min-w-0 overflow-y-auto overscroll-contain rounded-xl focus-visible:outline-2 focus-visible:outline-ring pr-2"
      >
        <ul className="m-0 grid list-none gap-3 p-0">
          {group.members.map((member) => (
            <MemberRow key={member.id} group={group} member={member} />
          ))}
        </ul>
      </section>
      {group.isOwner ? (
        <div className="min-w-0 self-start" data-slot="member-add-panel">
          {shortViewport ? (
            <details className="rounded-xl border p-3">
              <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold">
                Thêm thành viên
              </summary>
              <AddMemberForm
                groupId={group.groupId}
                memberUserIds={group.members.map((member) => member.userId)}
              />
            </details>
          ) : (
            <AddMemberForm
              groupId={group.groupId}
              memberUserIds={group.members.map((member) => member.userId)}
            />
          )}
        </div>
      ) : null}
    </div>
  );
}
