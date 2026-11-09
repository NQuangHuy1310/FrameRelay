import type { JobCellMutation } from "./job-review-schemas";

type State = {
  errorCodes: string[];
  resolution: "none" | "open" | "fixed" | "verified";
};
type Actor = { isAnnotator: boolean; isQc: boolean };

export function reviewTransition(
  actor: Actor,
  before: State | null,
  input: JobCellMutation,
): State | null {
  if (input.action === "review") {
    if (!actor.isQc) return null;
    return {
      errorCodes: [...input.errorCodes].sort(),
      resolution: input.errorCodes.length ? "open" : "none",
    };
  }
  if (!before?.errorCodes.length) return null;
  if (
    input.action === "fix" &&
    actor.isAnnotator &&
    ["open", "fixed"].includes(before.resolution)
  )
    return { ...before, resolution: "fixed" };
  if (
    input.action === "verify" &&
    actor.isQc &&
    ["fixed", "verified"].includes(before.resolution)
  )
    return { ...before, resolution: "verified" };
  return null;
}
