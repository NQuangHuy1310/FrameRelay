"use client";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { requestJson } from "@/shared/lib/http-client";
import { memberOptionSchema } from "../schemas";

export function useMemberOptions() {
  return useQuery({
    queryKey: ["groups", "member-options", "all"],
    queryFn: () =>
      requestJson("/api/groups/member-options", z.array(memberOptionSchema)),
  });
}
