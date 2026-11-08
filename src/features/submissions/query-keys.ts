export const submissionKeys = {
  all: ["submissions"] as const,
  detail: (id: string) => ["submissions", id] as const,
};
