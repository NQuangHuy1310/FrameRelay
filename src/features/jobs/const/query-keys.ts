export const jobKeys = {
  group: (id: string) => ["jobs", "group", id] as const,
  detail: (id: string) => ["jobs", id] as const,
  tracks: (id: string) => ["jobs", id, "tracks"] as const,
};

export const taskKeys = { group: (id: string) => ["tasks", id] as const };
