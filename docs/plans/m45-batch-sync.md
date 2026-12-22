# Bổ sung M45 — Đồng bộ theo ngưỡng ID và Gửi luôn

Trạng thái: **đã triển khai; chưa chạy build tổng thể**. Người dùng duyệt ngày 2026-12-22. Kế hoạch con của [M45](m45-job-data-sync.md), theo yêu cầu cấu hình số ID mỗi lần gửi để giảm request thừa và thêm action Gửi luôn.

Tham chiếu [kiến trúc](../ARCHITECTURE.md), [contract realtime](../engineering/realtime.md), [M28](m28-job-role-actions.md) và [M34](m34-annotation-progress.md).

## Đã có, giữ lại

- Ngưỡng 1–50 ID theo Job, mặc định 1, chỉ owner sửa; có revision, activity và [popover cấu hình](../../src/features/jobs/components/matrix/actions/job-batch-settings.tsx).
- [Workflow gửi](../../src/features/submissions/server/track-workflow.ts) tự gửi khi đủ ngưỡng và có API `send-completed` để gửi sớm, idempotent.
- [Nút Gửi QC](../../src/features/jobs/components/matrix/actions/job-track-completion.tsx) trên toolbar cho Annotator được gán.

Không cần schema, migration, endpoint hoặc dependency mới.

## Khoảng trống

1. **Realtime bỏ qua ngưỡng.** [recordActivity](../../src/features/activity/server/write-contract.ts) phát tín hiệu cho cả cặp và owner sau mỗi lần tích frame/ID, dù chưa có gì được gửi QC. Phía QC tải lại Matrix, chi tiết Job và hàng đợi cho phần chưa cần xử lý.
2. **Ngưỡng đếm cả ID làm dở.** [Completion contract](../../src/features/jobs/server/completion-contract.ts) đặt `done` khi ID có ít nhất một frame chờ gửi. Với ngưỡng mặc định 1, mỗi lần tích một frame mới tạo ngay một lượt gửi và một thông báo. Hành vi này đúng M34 nhưng không đúng cách hiểu "đủ N ID thì gửi".
3. **Gửi sớm chỉ đọc 50 ID.** Nếu ngưỡng không đếm ID làm dở, số ID chờ có thể vượt 50; lần gửi hiện tại sẽ bỏ lại phần dư mà vẫn trả thành công.
4. **Khó thấy action.** Popover trong ảnh nói Annotator có thể gửi sớm nhưng không có nút; Annotator không phải owner không mở được popover để xem ngưỡng.

## Hành vi đề xuất

| Tình huống | Annotator | QC và owner khác |
| --- | --- | --- |
| Tích frame/ID, chưa đủ ngưỡng | Lưu DB ngay; các tab Annotator đồng bộ | Không có tín hiệu realtime |
| Đủ N ID hoàn thành trọn vẹn | Tự gửi các ID đó | Một đợt đồng bộ; QC nhận thông báo như hiện tại |
| Bấm Gửi luôn | Gửi mọi phần hoàn thành, gồm ID làm dở | Như trên |
| Bỏ tích trước khi gửi | Lưu và đồng bộ các tab Annotator | Không có tín hiệu realtime |
| QC ghi lỗi, báo sửa, xác nhận, ghi chú, thêm ID, đổi ngưỡng | Giữ realtime ngay như M45 | Giữ realtime ngay như M45 |

- ID trọn vẹn là ID còn phần chờ gửi và toàn bộ phạm vi tồn tại được phủ bởi `readyRanges` + `sentRanges`, cùng cách tính của [tiến độ Job](../../src/features/jobs/server/annotation-summary.ts).
- Đổi ngưỡng không tự gửi ID đang chờ và không dùng quyền owner để gửi thay Annotator, giữ quyết định M28.
- QC/owner vẫn có thể thấy tiến độ chưa gửi khi tải trang, polling 60 giây hoặc do tín hiệu khác. Ngưỡng giảm request, không phải cơ chế ẩn dữ liệu.
- Mỗi lần tích vẫn có một request lưu của Annotator để không mất dữ liệu. Phần giảm là lượt tải lại phía người xem và lượt gửi/thông báo vụn.

### Giao diện

- Popover mở được cho owner và Annotator được gán. Owner sửa ngưỡng; Annotator không phải owner chỉ xem.
- Popover có tiến độ như `3/5 ID đủ để tự gửi` và nút **Gửi luôn (N ID)**. Nút chỉ hiện cho Annotator được gán, khóa khi không có phần chờ hoặc đang lưu. Owner không phải Annotator không có nút.
- Gửi luôn không lưu số đang nhập dở trong ô ngưỡng; Lưu ngưỡng vẫn là thao tác riêng.
- Nút Gửi QC trên toolbar đổi tên thành Gửi luôn và dùng chung mutation, trạng thái chờ và thông báo lỗi. Popover đóng khi bắt đầu gửi.

### Tín hiệu

- [Change contract](../../src/features/jobs/server/change-contract.ts) thêm phạm vi nhận `annotator` hoặc `all`. Activity `track.completed` dùng `annotator`; mọi activity khác dùng `all`.
- Khi đủ ngưỡng, `submission.sent` trong cùng transaction phát `all`. [Listener](../../src/features/notifications/server/listener.ts) gom theo Job và `all` luôn thắng `annotator`.
- Payload vẫn chỉ có ID và phạm vi, được validate; server đọc lại người nhận và role từ DB. Event SSE gửi xuống trình duyệt không đổi.

## Tasks

| Task | WHAT | WHERE | VERIFY |
| --- | --- | --- | --- |
| T1 | Ngưỡng chỉ đếm và tự gửi ID trọn vẹn; Gửi luôn chia mọi phần chờ thành các lượt tối đa 50 ID/200 ranges trong một transaction | `jobs/server/completion-contract.ts`; `submissions/server/track-workflow.ts` | Integration: N-1/N ID, ID làm dở, nhiều khoảng, đã gửi một phần, hơn 50 ID, retry, đồng thời, rollback |
| T2 | Tín hiệu theo phạm vi nhận | `jobs/server/change-contract.ts`; `activity/server/write-contract.ts`; `notifications/server/listener.ts` | Integration: chưa đủ ngưỡng chỉ Annotator nhận; đủ ngưỡng/Gửi luôn cả cặp và owner nhận; gom không làm hẹp phạm vi; role thu hồi |
| T3 | API trả riêng số ID đủ ngưỡng và số ID có phần chờ; popover và nút Gửi luôn | `qc-matrix/server/job-read-service.ts`; `jobs/components/matrix/`; `jobs/components/forms/` | E2E desktop/narrow: owner, owner kiêm Annotator, Annotator, QC; bàn phím, lỗi/thử lại, ô nhập dở |
| T4 | Hồi quy và đo số request trước/sau với cùng kịch bản tích ID | `tests/` | QC không có GET do tích dưới ngưỡng; đủ ngưỡng vẫn hiện trong 2 giây; các hành trình M45 đạt |
| T5 | Cập nhật tài liệu theo code đã kiểm chứng | architecture, realtime, testing, decisions, roadmap | Ghi quyết định thay M34 và tiêu chí 1 của M45 về đồng bộ tiến độ |

Chạy lint, typecheck, unit, build, integration trên DB test riêng và E2E liên quan. Test hiện có dựa vào tự gửi từng frame phải được đổi theo quyết định mới, không bỏ kiểm tra gửi từng phần.

## Đã duyệt

1. **Cách đếm ngưỡng:** đề xuất chỉ đếm ID hoàn thành trọn vẹn. Thay quyết định M34 đang đếm ID có ít nhất một frame chờ gửi.
2. **Tiến độ dưới ngưỡng:** đề xuất không đồng bộ ngay cho QC và owner. Thu hẹp tiêu chí 1 của M45.

## Bằng chứng — 2026-12-22

- Lint, typecheck, 29 unit và 22 integration trên DB test riêng đạt.
- Cùng kịch bản 10 ID, ngưỡng 5: GET phía QC giảm từ 28 xuống 6. Tám ID dưới ngưỡng không tạo GET; hai lần đủ ngưỡng hiện sau 236 và 913 ms.
- Lượt E2E rộng bị dừng giữa chừng theo yêu cầu người dùng vì quá nặng: 19 đạt, 4 lỗi, phần còn lại (chủ yếu màn hình hẹp) chưa chạy xong.
- Đã chạy lại riêng, một worker, đều đạt: `job-error-feedback` desktop (sửa kỳ vọng khoảng frame), `job-data-sync` desktop và `job-role-actions` narrow. Bản narrow của `job-error-feedback` chưa chạy lại.
- `job-data-sync` từng chưa khớp dữ liệu trong 5 giây sau offline khi máy tải nặng; chạy riêng thì đạt. Chưa chứng minh được nguyên nhân.
- Lệch 4px ở narrow là do trình duyệt cuộn khung để bấm nút bị che, không phải bố cục đổi khi gửi. Đã thu gọn toolbar màn hình hẹp: nút ngưỡng của Annotator chỉ còn icon, tóm tắt bỏ số ID đủ tự gửi (vẫn có trong popover). Đã xem ảnh.
- Chưa chạy `pnpm build` vì phần overview đang được người dùng sửa song song.
