"use client";
import { ContentLoading } from "@/shared/components/molecules/content-loading";
import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { useTracks } from "../hooks/queries";

export function TrackList({ jobId }: { jobId: string }) {
  const [after, setAfter] = useState<string>();
  const query = useTracks(jobId, after);
  return (
    <section className="form-panel" aria-labelledby="track-list-title">
      <h2 id="track-list-title">Track của Job</h2>
      {query.isPending ? <ContentLoading label="Đang tải Track…" /> : null}
      {query.error ? (
        <div role="alert">
          <p>{query.error.message}</p>
          <Button variant="outline" onClick={() => query.refetch()}>
            Thử lại
          </Button>
        </div>
      ) : null}
      {query.data?.tracks.length === 0 ? (
        <p>Chưa có Track trên trang này.</p>
      ) : null}
      <ul className="record-list">
        {query.data?.tracks.map((track) => (
          <li key={track.id}>
            <strong>Track {track.trackKey}</strong>
            {track.className ? <span> · {track.className}</span> : null}
            <p>
              {track.ranges
                .map(
                  (range) =>
                    `${range.start}–${range.end} (${range.end - range.start + 1} frame)`,
                )
                .join(", ")}
            </p>
          </li>
        ))}
      </ul>
      <div className="role-controls">
        {after ? (
          <Button variant="outline" onClick={() => setAfter(undefined)}>
            Trang đầu
          </Button>
        ) : null}
        {query.data?.next ? (
          <Button variant="outline" onClick={() => setAfter(query.data!.next!)}>
            Trang Track tiếp
          </Button>
        ) : null}
      </div>
    </section>
  );
}
