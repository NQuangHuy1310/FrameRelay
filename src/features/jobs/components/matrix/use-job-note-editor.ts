import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { useTrackNote } from "../../hooks/use-track-note";
import type { JobMatrixModel } from "../../hooks/use-job-matrix";
import {
  createTrackNoteAutosave,
  type NoteTarget,
} from "../../track-note-autosave";

export function useJobNoteAutosave(jobId: string, matrix: JobMatrixModel) {
  const { mutateAsync } = useTrackNote();
  const snapshot = useRef(matrix);
  useLayoutEffect(() => {
    snapshot.current = matrix;
  }, [matrix]);
  const reload = useCallback(async (target: NoteTarget) => {
    const result = await snapshot.current.query.refetch({ throwOnError: true });
    return result.data?.pages
      .flatMap((page) => page.notes)
      .find(
        (note) => note.trackId === target.trackId && note.role === target.role,
      );
  }, []);
  const store = useMemo(
    () =>
      createTrackNoteAutosave(
        (input) => mutateAsync({ ...input, jobId }),
        // The store retains this callback; it only runs after a reload action.
        // eslint-disable-next-line react-hooks/refs
        reload,
      ),
    [mutateAsync, jobId, reload],
  );
  useEffect(() => {
    store.sync(matrix.query.data?.notes ?? []);
  }, [store, matrix.query.data?.notes]);
  useEffect(() => () => store.flushAll(), [store]);
  return store;
}
