"use client";

import { useSyncExternalStore } from "react";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { requestJson } from "@/shared/lib/http-client";
import { notificationPageSchema, notificationSchema } from "../schemas";
import { notificationKeys } from "../query-keys";

const subscribe = () => () => {};

export function useNotifications(userId: string) {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const query = useInfiniteQuery({
    queryKey: [...notificationKeys.all, userId, "feed"],
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam, signal }) =>
      requestJson(
        `/api/notifications${pageParam ? `?before=${pageParam}` : ""}`,
        notificationPageSchema,
        { signal },
      ),
    getNextPageParam: (page) => page.next ?? undefined,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
  });
  return {
    ...query,
    data: hydrated ? query.data : undefined,
    isPending: !hydrated || query.isPending,
    isError: hydrated && query.isError,
    isFetching: hydrated && query.isFetching,
    hasNextPage: hydrated && query.hasNextPage,
  };
}

export function useReadNotification(userId: string) {
  const cache = useQueryClient();
  const key = [...notificationKeys.all, userId, "feed"];
  return useMutation({
    mutationFn: (id: string) =>
      requestJson(`/api/notifications/${id}/read`, notificationSchema, {
        method: "POST",
        body: "{}",
      }),
    onSuccess: async (notification) => {
      await cache.cancelQueries({ queryKey: key });
      cache.setQueryData<
        NonNullable<ReturnType<typeof useNotifications>["data"]>
      >(key, (data) => {
        if (!data) return data;
        return {
          ...data,
          pages: data.pages.map((page) => ({
            ...page,
            items: page.items.map((item) =>
              item.id === notification.id ? { ...item, ...notification } : item,
            ),
          })),
        };
      });
      await cache.invalidateQueries({ queryKey: key });
    },
  });
}
