import { useEffect, useSyncExternalStore } from "react";
import { Textarea } from "@/shared/components/ui/textarea";
import { Button } from "@/shared/components/ui/button";
import {
  noteKey,
  type NoteTarget,
  type TrackNoteAutosave,
} from "../../track-note-autosave";

export function JobNoteInput({
  note,
  store,
  onError,
}: {
  note: NoteTarget;
  store: TrackNoteAutosave;
  onError: () => void;
}) {
  const key = noteKey(note);
  const draft = useSyncExternalStore(
    (listener) => store.subscribe(key, listener),
    () => store.get(key),
    () => undefined,
  );
  useEffect(() => {
    if (draft?.status === "error") onError();
  }, [draft?.status, onError]);
  const label = `Ghi chú ${note.role === "annotator" ? "Annotator" : "QC"} ID ${note.label}`;
  return (
    <div
      data-note-input
      className="flex h-full min-h-0 flex-col text-left font-normal"
      onClick={(event) => event.stopPropagation()}
    >
      <Textarea
        aria-label={label}
        value={draft?.content ?? note.content}
        readOnly={!note.editable}
        maxLength={1000}
        rows={1}
        aria-describedby={
          draft?.status === "error" ? `${key}-status` : undefined
        }
        aria-invalid={draft?.status === "error"}
        onChange={(event) => store.change(note, event.target.value)}
        onBlur={() => void store.flush(note)}
        className="h-full min-h-0 flex-1 resize-none field-sizing-fixed rounded-none border-0 bg-transparent !px-0 py-1.5 text-[13px] leading-5 !font-normal shadow-none focus-visible:ring-0 md:text-[13px] dark:bg-transparent"
      />
      {draft?.status === "error" ? (
        <div
          id={`${key}-status`}
          className="shrink-0 text-xs leading-4 text-muted-foreground"
          role="alert"
        >
          <>
            <span className="text-destructive">{draft.error}</span>
            <Button
              type="button"
              variant="link"
              size="xs"
              className="!min-h-6 !px-0"
              onClick={() =>
                draft.conflict ? void store.reload(note) : store.retry(note)
              }
            >
              {draft.conflict ? "Tải bản mới" : "Thử lại"}
            </Button>
          </>
        </div>
      ) : null}
    </div>
  );
}
