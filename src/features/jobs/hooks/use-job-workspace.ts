"use client";

import { useSyncExternalStore } from "react";
import { useJob } from "./queries";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function useJobWorkspace(jobId: string) {
  // Breadcrumbs may populate the query cache before this boundary hydrates.
  const hydrated = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const query = useJob(jobId);
  return { query, loading: !hydrated || query.isPending };
}
