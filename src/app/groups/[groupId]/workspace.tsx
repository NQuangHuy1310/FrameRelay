"use client";
import { useGroup } from "@/features/groups/hooks/queries";
import { GroupPage } from "@/features/groups/components/group-page";
import { GroupJobs } from "@/features/jobs/components/group-jobs";

export function GroupWorkspace({ groupId }: { groupId: string }) {
  const query = useGroup(groupId);
  return (
    <GroupPage groupId={groupId}>
      {query.data ? <GroupJobs group={query.data} /> : null}
    </GroupPage>
  );
}
