import { Button } from "@/shared/components/ui/button";
import { z } from "zod";
import type { trackPageSchema } from "@/features/jobs/schemas";

type Track = z.infer<typeof trackPageSchema>["tracks"][number];

export function SubmissionTrackPicker({
  tracks,
  selected,
  onToggle,
  next,
  after,
  onPage,
}: {
  tracks: Track[];
  selected: string[];
  onToggle: (track: Track, checked: boolean) => void;
  next: string | null;
  after?: string;
  onPage: (after?: string) => void;
}) {
  return (
    <fieldset>
      <legend>Chọn Track gửi QC</legend>
      <p className="intro">
        Khi chọn Track, lấy phạm vi đã khai báo. Bạn có thể sửa ranges trước khi
        gửi.
      </p>
      {tracks.length === 0 ? <p>Chưa có Track trên trang này.</p> : null}
      {tracks.map((track) => (
        <label className="checkbox-label" key={track.id}>
          <input
            type="checkbox"
            checked={selected.includes(track.id)}
            disabled={selected.length >= 50 && !selected.includes(track.id)}
            onChange={(event) => onToggle(track, event.target.checked)}
          />
          Gửi Track {track.trackKey}
        </label>
      ))}
      <div className="role-controls">
        {after ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => onPage(undefined)}
          >
            Trang Track đầu
          </Button>
        ) : null}
        {next ? (
          <Button type="button" variant="outline" onClick={() => onPage(next)}>
            Trang chọn Track tiếp
          </Button>
        ) : null}
      </div>
    </fieldset>
  );
}
