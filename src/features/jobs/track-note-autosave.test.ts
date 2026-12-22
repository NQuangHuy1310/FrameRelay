import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HttpError } from "@/shared/lib/http-client";
import {
  createTrackNoteAutosave,
  noteKey,
  type NoteTarget,
} from "./track-note-autosave";

const note: NoteTarget = {
  trackId: "1",
  role: "annotator",
  label: "1",
  content: "",
  revision: 0,
  editable: true,
};
const deferred = <T>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
};
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
});

describe("track note autosave", () => {
  it("debounces typing and sends only the latest content", async () => {
    const save = vi.fn().mockResolvedValue({ revision: 1 });
    const store = createTrackNoteAutosave(save, vi.fn());
    store.change(note, "a");
    await vi.advanceTimersByTimeAsync(500);
    store.change(note, "abc");
    await vi.advanceTimersByTimeAsync(699);
    expect(save).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(save).toHaveBeenCalledExactlyOnceWith({
      trackId: "1",
      role: "annotator",
      content: "abc",
      revision: 0,
    });
    expect(store.get(noteKey(note))?.status).toBe("saved");
  });

  it("queues edits made during a request using the acknowledged revision and saves other cells independently", async () => {
    const first = deferred<{ revision: number }>();
    const save = vi
      .fn()
      .mockImplementationOnce(() => first.promise)
      .mockResolvedValue({ revision: 9 });
    const store = createTrackNoteAutosave(save, vi.fn());
    store.change(note, "first");
    await vi.advanceTimersByTimeAsync(700);
    store.change(note, "newest");
    store.change({ ...note, trackId: "2" }, "other cell");
    await vi.advanceTimersByTimeAsync(700);
    expect(save).toHaveBeenCalledTimes(2);
    expect(save.mock.calls[1][0].trackId).toBe("2");
    first.resolve({ revision: 7 });
    await vi.advanceTimersByTimeAsync(1);
    expect(save.mock.calls[2][0]).toMatchObject({
      trackId: "1",
      content: "newest",
      revision: 7,
    });
    expect(store.get(noteKey(note))?.content).toBe("newest");
  });

  it("flushes on blur, skips unchanged content and keeps drafts across subscriptions and polling", async () => {
    const save = vi.fn().mockResolvedValue({ revision: 1 });
    const store = createTrackNoteAutosave(save, vi.fn());
    const unsubscribe = store.subscribe(noteKey(note), vi.fn());
    store.change(note, "draft");
    unsubscribe();
    store.sync([{ ...note, content: "from another tab", revision: 10 }]);
    expect(store.get(noteKey(note))?.content).toBe("draft");
    await store.flush(note);
    await vi.advanceTimersByTimeAsync(1000);
    expect(save).toHaveBeenCalledTimes(1);
    store.change(note, "draft ");
    await store.flush(note);
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("keeps drafts and stops automatically retrying after conflict; reload replaces only on request", async () => {
    const save = vi
      .fn()
      .mockRejectedValue(new HttpError("Ghi chú đã thay đổi", 409));
    const store = createTrackNoteAutosave(
      save,
      vi.fn().mockResolvedValue({ ...note, content: "remote", revision: 3 }),
    );
    store.change(note, "my draft");
    await vi.advanceTimersByTimeAsync(700);
    store.change(note, "still my draft");
    await vi.advanceTimersByTimeAsync(3000);
    store.retry(note);
    expect(save).toHaveBeenCalledTimes(1);
    expect(store.get(noteKey(note))).toMatchObject({
      content: "still my draft",
      status: "error",
      conflict: true,
    });
    await store.reload(note);
    expect(store.get(noteKey(note))).toEqual({
      content: "remote",
      status: "saved",
    });
  });

  it("retries uncertain outcomes with the same revision and uses the server revision for subsequent edits", async () => {
    const save = vi
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue({ revision: 4 });
    const store = createTrackNoteAutosave(save, vi.fn());
    store.change(note, "saved but response lost");
    await vi.advanceTimersByTimeAsync(700);
    store.retry(note);
    await vi.advanceTimersByTimeAsync(1);
    expect(save.mock.calls[1][0].revision).toBe(0);
    store.change(note, "next edit");
    await vi.advanceTimersByTimeAsync(700);
    expect(save.mock.calls[2][0].revision).toBe(4);
  });
  it("preserves typing performed while reloading a conflict", async () => {
    const loading = deferred<NoteTarget>();
    const save = vi
      .fn()
      .mockRejectedValueOnce(new HttpError("Ghi chú đã thay đổi", 409))
      .mockResolvedValue({ revision: 4 });
    const store = createTrackNoteAutosave(save, () => loading.promise);
    store.change(note, "old draft");
    await vi.advanceTimersByTimeAsync(700);
    const reloaded = store.reload(note);
    store.change(note, "typed during reload");
    loading.resolve({ ...note, content: "remote", revision: 3 });
    await reloaded;
    expect(store.get(noteKey(note))?.content).toBe("typed during reload");
    await vi.advanceTimersByTimeAsync(700);
    expect(save.mock.calls[1][0]).toMatchObject({
      content: "typed during reload",
      revision: 3,
    });
  });
});
