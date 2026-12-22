import {
  trackNoteInputSchema,
  type TrackNote,
  type TrackNoteInput,
} from "./note-schemas";
import { HttpError } from "@/shared/lib/http-client";

export type NoteTarget = TrackNote & { label: string; editable: boolean };
export type NoteDraft = {
  content: string;
  status: "waiting" | "saving" | "saved" | "error";
  error?: string;
  conflict?: boolean;
};
type Entry = {
  note: NoteTarget;
  base: string;
  revision: number;
  snapshot: NoteDraft;
  saving: boolean;
  changedAt: number;
  timer?: ReturnType<typeof setTimeout>;
};
type Save = (
  input: TrackNoteInput & { trackId: string },
) => Promise<{ revision: number }>;
export const NOTE_DEBOUNCE_MS = 700;
export const noteKey = (note: Pick<TrackNote, "trackId" | "role">) =>
  `${note.trackId}:${note.role}`;

export function createTrackNoteAutosave(
  save: Save,
  reload: (note: NoteTarget) => Promise<TrackNote | undefined>,
) {
  const entries = new Map<string, Entry>();
  const listeners = new Map<string, Set<() => void>>();
  const emit = (entry: Entry, next: NoteDraft) => {
    entry.snapshot = next;
    listeners.get(noteKey(entry.note))?.forEach((listener) => listener());
  };
  const schedule = (entry: Entry) => {
    clearTimeout(entry.timer);
    entry.timer = setTimeout(
      () => void flush(entry.note),
      Math.max(0, entry.changedAt + NOTE_DEBOUNCE_MS - Date.now()),
    );
  };
  const flush = async (note: NoteTarget) => {
    const entry = entries.get(noteKey(note));
    if (!entry || entry.saving || entry.snapshot.status === "error") return;
    clearTimeout(entry.timer);
    const parsed = trackNoteInputSchema.safeParse({
      role: note.role,
      content: entry.snapshot.content,
      revision: entry.revision,
    });
    if (!parsed.success) {
      emit(entry, {
        ...entry.snapshot,
        status: "error",
        error: parsed.error.issues[0].message,
      });
      return;
    }
    if (parsed.data.content === entry.base) {
      emit(entry, { content: entry.snapshot.content, status: "saved" });
      return;
    }
    entry.saving = true;
    emit(entry, { content: entry.snapshot.content, status: "saving" });
    try {
      const result = await save({ ...parsed.data, trackId: note.trackId });
      entry.base = parsed.data.content;
      entry.revision = result.revision;
      entry.saving = false;
      const dirty = entry.snapshot.content.trim() !== entry.base;
      emit(entry, {
        content: entry.snapshot.content,
        status: dirty ? "waiting" : "saved",
      });
      if (dirty) schedule(entry);
    } catch (error) {
      entry.saving = false;
      emit(entry, {
        content: entry.snapshot.content,
        status: "error",
        conflict: error instanceof HttpError && error.status === 409,
        error:
          error instanceof HttpError
            ? error.message
            : "Chưa lưu được ghi chú. Nội dung của bạn vẫn được giữ lại.",
      });
    }
  };
  return {
    get: (key: string) => entries.get(key)?.snapshot,
    subscribe(key: string, listener: () => void) {
      const group = listeners.get(key) ?? new Set();
      listeners.set(key, group);
      group.add(listener);
      return () => {
        group.delete(listener);
        if (!group.size) listeners.delete(key);
      };
    },
    change(note: NoteTarget, content: string) {
      if (!note.editable) return;
      const key = noteKey(note);
      let entry = entries.get(key);
      if (!entry) {
        entry = {
          note,
          base: note.content,
          revision: note.revision,
          snapshot: { content, status: "waiting" },
          saving: false,
          changedAt: Date.now(),
        };
        entries.set(key, entry);
      }
      entry.changedAt = Date.now();
      emit(entry, {
        ...entry.snapshot,
        content,
        status:
          entry.snapshot.status === "error"
            ? "error"
            : entry.saving
              ? "saving"
              : "waiting",
      });
      if (entry.snapshot.status !== "error") schedule(entry);
    },
    sync(notes: TrackNote[]) {
      for (const note of notes) {
        const entry = entries.get(noteKey(note));
        if (
          !entry ||
          entry.snapshot.status !== "saved" ||
          note.revision <= entry.revision
        )
          continue;
        entry.base = note.content;
        entry.revision = note.revision;
        emit(entry, { content: note.content, status: "saved" });
      }
    },
    flush,
    flushAll() {
      for (const entry of entries.values()) void flush(entry.note);
    },
    retry(note: NoteTarget) {
      const entry = entries.get(noteKey(note));
      if (!entry || entry.snapshot.conflict) return;
      emit(entry, { content: entry.snapshot.content, status: "waiting" });
      void flush(note);
    },
    async reload(note: NoteTarget) {
      const entry = entries.get(noteKey(note));
      if (!entry || entry.saving) return;
      entry.saving = true;
      const previousContent = entry.snapshot.content;
      try {
        const current = await reload(note);
        entry.base = current?.content ?? "";
        entry.revision = current?.revision ?? 0;
        const edited = entry.snapshot.content !== previousContent;
        emit(entry, {
          content: edited ? entry.snapshot.content : entry.base,
          status: edited ? "waiting" : "saved",
        });
        if (edited) schedule(entry);
      } catch {
        emit(entry, {
          ...entry.snapshot,
          error: "Không tải được bản mới. Nội dung của bạn vẫn được giữ lại.",
        });
      } finally {
        entry.saving = false;
      }
    },
  };
}
export type TrackNoteAutosave = ReturnType<typeof createTrackNoteAutosave>;
