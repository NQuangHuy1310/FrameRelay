"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from "@tanstack/react-query";
import type { JobReview } from "@/features/qc-matrix/job-review-schemas";
import { annotationAt } from "../annotation-progress";
import { jobKeys } from "../const/query-keys";
import type { WorkflowTrack } from "../workflow-schemas";
import type { useJobWorkflowMutation } from "./workflow-mutations";

type Target = { trackId: string; frame: number };
type Queue = {
  jobId: string;
  items: Target[];
  running: boolean;
  active: boolean;
};
type Workflow = ReturnType<typeof useJobWorkflowMutation>;

export function useAnnotationCellToggle(
  jobId: string,
  workflow: Workflow,
  tracks: WorkflowTrack[],
) {
  const cache = useQueryClient();
  const queueRef = useRef<Queue>({
    jobId,
    items: [],
    running: false,
    active: true,
  });
  const [annotationPending, setPending] = useState(false);
  const { mutateAsync } = workflow;
  useEffect(() => {
    const queue = queueRef.current;
    queue.active = true;
    return () => {
      queue.active = false;
      queue.items = [];
    };
  }, []);
  const toggleAnnotation = useCallback(
    (trackId: string, frame: number) => {
      const queue = queueRef.current;
      if (!queue.active) return;
      queue.items.push({ trackId, frame });
      if (queue.running) return;
      queue.running = true;
      setPending(true);
      void drainQueue(queue, cache, tracks, mutateAsync)
        .catch(() => {
          // Mutation feedback reports the failure; queued writes must stop.
          queue.items = [];
        })
        .finally(() => {
          queue.running = false;
          if (queue.active) setPending(false);
        });
    },
    [cache, mutateAsync, tracks],
  );
  return { toggleAnnotation, annotationPending };
}

async function drainQueue(
  queue: Queue,
  cache: QueryClient,
  tracks: WorkflowTrack[],
  mutate: Workflow["mutateAsync"],
) {
  while (queue.active && queue.items.length) {
    const target = queue.items.shift()!;
    const track =
      latestTrack(cache, queue.jobId, target.trackId) ??
      tracks.find((item) => item.id === target.trackId);
    if (!track) continue;
    const state = annotationAt(track, target.frame);
    if (state === "submitted") continue;
    await mutate({
      type: "complete",
      trackId: track.id,
      revision: track.revision,
      ranges: [{ start: target.frame, end: target.frame }],
      state: state === "draft" ? "done" : "draft",
    });
  }
}

function latestTrack(cache: QueryClient, jobId: string, trackId: string) {
  const matches = cache.getQueriesData<InfiniteData<JobReview>>({
    queryKey: [...jobKeys.detail(jobId), "review"],
  });
  return matches
    .flatMap(
      ([, data]) =>
        data?.pages.flatMap((page) =>
          page.tracks.filter((track) => track.id === trackId),
        ) ?? [],
    )
    .reduce<WorkflowTrack | undefined>(
      (latest, track) =>
        !latest || track.revision > latest.revision ? track : latest,
      undefined,
    );
}
