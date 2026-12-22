import { expect, type Page } from "@playwright/test";
import type { JobReview } from "../../src/features/qc-matrix/job-review-schemas";

export async function seedMatrixNotes(
  page: Page,
  qc: Page,
  jobId: string,
  origin: string,
) {
  const response = await page.request.get(
    `/api/jobs/${jobId}/review?startFrame=0&endFrame=19`,
  );
  expect(response.status()).toBe(200);
  const { tracks } = (await response.json()) as JobReview;
  const notes = [
    [
      0,
      "annotator",
      "Đối tượng bị che ở frame 12–16.\nGiữ cùng ID khi xuất hiện lại.",
    ],
    [0, "qc", "Kiểm tra lại vị trí ở frame 14."],
    [2, "annotator", "Đã nối lại track sau đoạn che khuất."],
    [3, "qc", "Thiếu khung ở frame 8–10.\nBổ sung trước khi gửi lại."],
    [5, "annotator", "Hai đối tượng giao nhau ở frame 18."],
    [5, "qc", "Giữ ID theo hướng di chuyển ban đầu."],
    [8, "annotator", "Ánh sáng yếu, biên đối tượng khó xác định."],
    [11, "qc", "Cần thống nhất kích thước khung."],
  ] as const;
  for (const [index, role, content] of notes) {
    const writer = role === "qc" ? qc : page;
    const result = await writer.request.patch(
      `/api/jobs/${jobId}/tracks/${tracks[index].id}/notes`,
      {
        headers: { origin },
        data: { role, content, revision: 0 },
      },
    );
    expect(result.status()).toBe(200);
  }
  for (const track of tracks.slice(0, 4)) {
    const result = await page.request.post(
      `/api/jobs/${jobId}/tracks/${track.id}/complete`,
      {
        headers: { origin },
        data: { revision: track.revision },
      },
    );
    expect(result.status()).toBe(200);
  }
}
