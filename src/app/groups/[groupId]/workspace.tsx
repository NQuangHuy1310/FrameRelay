"use client";
import { useSyncExternalStore } from "react";
import { useGroup } from "@/features/groups/hooks/queries";
import { GroupPage } from "@/features/groups/components/group-page";
import { GroupJobs } from "@/features/jobs/components/task/group-jobs";
import { PageLoading } from "@/shared/components/templates/page-loading";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function GroupWorkspace({ groupId }: { groupId: string }) {
  const hydrated = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const query = useGroup(groupId);
  // The browser query cache can be populated before this streamed boundary hydrates.
  if (!hydrated) return <PageLoading label="Đang tải nhóm…" />;
  return (
    <GroupPage groupId={groupId}>
      {query.data ? <GroupJobs group={query.data} /> : null}
    </GroupPage>
  );
}
