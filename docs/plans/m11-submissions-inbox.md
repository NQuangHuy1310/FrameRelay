# M11 — Send to QC, Inbox và thông báo lưu bền vững

Trạng thái: Phase 5; hoàn tất 2026-11-09. Ngày lập: 2026-11-09.

## Mục tiêu và phụ thuộc

M09–M10; contract M07 về range/overlap/gửi lại, assignment, quyền và trạng thái submission.

Đây là kế hoạch triển khai, chưa phải hành vi hiện có. Tham chiếu [kiến trúc hiện tại](../ARCHITECTURE.md), [yêu cầu MVP](../product/mvp-requirements.md), [decision log](../decisions.md) và [hướng dẫn kiểm thử](../engineering/testing.md).

## Điểm tích hợp

Submissions gọi contract membership/Job công khai. Notifications cung cấp API giao dịch hẹp cho M12; SSE M13 chỉ chuyển tín hiệu. Chưa tạo transport mới hoặc phụ thuộc SSE trong service.

Các đường dẫn feature/route mới bên dưới là vị trí dự kiến; xác nhận tên và contract trước khi viết code. Không thêm dependency, đổi lockfile hoặc cài skill mới mà chưa có phê duyệt tương ứng.

## T1 — Ghi submission nguyên tử

**WHAT:** Form nhiều Track/nhiều ranges, gửi tới QC được gán cho Job và kiểm tra lại cặp Annotator–QC còn đủ quyền tại thời điểm gửi. Zod kiểm tra payload/giới hạn và range đóng hai đầu. Từ chối overlap cùng Job/Track/frame đang chờ QC, cho gửi phần mới và gửi lại sau feedback; kiểm tra này phải an toàn khi hai request đồng thời, không chỉ check rồi insert ngoài cơ chế khóa/constraint thích hợp. Transaction lưu submission/ranges, activity và notification người nhận, phát NOTIFY sau commit qua PostgreSQL.

**WHERE:** src/features/submissions/; src/features/notifications/; thin adapters trong src/app/; drizzle/.

**VERIFY:** Double-click/retry cùng key không tạo trùng; cùng key khác payload bị xử lý rõ; lỗi giữa transaction không để lại dữ liệu dở dang. Kiểm tra lại quyền trong transaction thích hợp; hai request đồng thời khác idempotency key nhưng trùng phạm vi không cùng thành công.

## T2 — Inbox và notifications qua HTTP

**WHAT:** Inbox theo người nhận/trạng thái, danh sách đã gửi cho Annotator, notifications phân trang/đã đọc và deep link tới submission đúng phạm vi. Cho phép reload/refetch để kiểm chứng trước SSE; chưa gắn nhãn realtime.

**WHERE:** src/features/submissions/; src/features/notifications/; src/app/.

**VERIFY:** QC khác/người ngoài nhóm không thấy việc; đánh dấu đọc chỉ cho chủ notification; link mở đúng Track/ranges, refresh giữ dữ liệu.

## T3 — Contract cho feedback và SSE

**WHAT:** Định nghĩa contract ghi notification dùng cùng transaction bên gọi, cursor/event ID ổn định, loại sự kiện có version và query keys theo phạm vi. Notification sở hữu durable store, không phụ thuộc transport.

**WHERE:** src/features/notifications/server/; src/features/notifications/schemas.ts; docs/ARCHITECTURE.md; docs/engineering/realtime.md.

**VERIFY:** Contract không tạo nested transaction ngoài ý muốn; signal chỉ chứa ID; rollback không có event hợp lệ; boundary kiểm tra JSON đầu vào.

## Điều kiện qua mốc

Annotator gửi nhiều Track/ranges; đúng QC thấy trong Inbox sau refetch và mở đúng phần việc. Chạy lint/typecheck/unit/build/E2E hai tài khoản và DB integration về transaction, uniqueness, retry, cursor.

Trước nghiệm thu, ghi tại đây file thay đổi, checks đã chạy, kết quả và vấn đề còn lại. Chỉ đánh dấu hoàn tất khi có bằng chứng; không coi việc viết plan là hoàn thành triển khai.

## Task chi tiết trước triển khai — 2026-11-09

Thực hiện tuần tự theo phụ thuộc. Mỗi task dưới đây là một đơn vị kiểm chứng và commit local riêng sau khi hoàn tất; không push. Task UI/backend chưa kiểm chứng không được đánh dấu xong. Cập nhật bằng chứng ngay dưới bảng khi hoàn tất.

| Task | WHAT | WHERE | VERIFY | Trạng thái |
| --- | --- | --- | --- | --- |
| T3.1 | Durable notifications, activity và contract transaction/version | `features/notifications; features/activity; drizzle` | Rollback, JSON validation; cursor không phụ thuộc transport | Hoàn tất 2026-11-09 |
| T1.1 | Submission/ranges, idempotency và khóa chống overlap đồng thời | `features/submissions/server; drizzle` | Retry cùng/khác payload; concurrent overlap; rollback | Hoàn tất 2026-11-09 |
| T1.2 | Form gửi nhiều Track/range tới QC của Job | `features/submissions/components; app` | Bounds, thông báo validation; request trực tiếp trái quyền | Hoàn tất 2026-11-09 |
| T2.1 | Inbox/đã gửi, notifications HTTP và đánh dấu đọc | `features/submissions; features/notifications; app` | Phân trang, đúng người nhận, deep link và refresh | Hoàn tất 2026-11-09 |
| T3.2 | Nghiệm thu contract cho feedback/SSE | `tests/integration; tests/e2e; docs` | Hai session qua HTTP; đủ static/unit/build/DB/E2E | Hoàn tất 2026-11-09 |

### Thiết kế T3.1 trước triển khai

Activity có feature riêng để các workflow ghi log trong transaction mà không phụ thuộc transport. Notification dùng counter theo recipient, khóa hàng counter tới commit; cursor được cấp tuần tự theo commit của từng người nhận, không dùng sequence toàn cục làm bảo đảm commit order. Ghi notification phát pg_notify với ID trong cùng transaction. Schema Job reference được công khai hẹp cho FK; không xuất repository.

### Bằng chứng T3.1 — 2026-11-09

- Notifications/activity schemas và writer contracts, public Job FK references, DB transaction type và migration `0006`. Writer dùng transaction caller; khóa counter theo recipient tới commit và signal ID-only. Activity snapshot giới hạn 16 KiB; notification payload validate version 1 bằng Zod.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (12 tests), `pnpm build` đạt; integration 7 tests đạt, gồm rollback cả log/notification/counter, NOWAIT xác nhận khóa counter và NOTIFY chỉ phát ID hai event commit.
- Bổ sung alias `@/` trong Vitest sau khi phát hiện unit test không resolve cross-feature import; đã chạy lại đạt. Chưa có submission, notification HTTP hoặc SSE.

### Bằng chứng T1.1 — 2026-11-09

- Schema/range constraints và migration `0007`, submission service/validation và POST API theo Job. Service khóa Job, kiểm tra lại session actor/assignment/Track scope, chuẩn hóa ranges, so hash payload cho retry rồi kiểm tra overlap pending trong transaction. Tối đa 50 Track/200 ranges tổng mỗi request; không giới hạn tổng Job.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (13 tests), `pnpm build` đạt; integration 8 tests đạt. Test mới kiểm tra retry dạng range chuẩn hóa, key khác payload, quyền QC, từ chối overlap/ngoài Track, gửi phần mới, hai request đồng thời trùng phần chỉ một thành công; lỗi notification giả lập bằng constraint test được gỡ trong finally làm rollback submission/ranges/activity.
- Chưa có form gửi hoặc Inbox/read notifications. Chưa chuyển trạng thái feedback; trạng thái ban đầu chỉ pending.

### Bằng chứng T1.2 — 2026-11-09

- Form chọn Track phân trang, giữ Track đã chọn giữa các trang, nhập nhiều ranges và idempotency key giữ theo payload khi retry; app ghép form với JobPage qua slot, không tạo import submissions từ jobs. Query keys Job có module thuần công khai.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (13 tests), `pnpm build` đạt. Auth E2E đạt 10 tests desktop/narrow (6 prototype skip), gồm form hai Track, lỗi pending overlap, gửi riêng phần mới và API từ QC bị 403. Đã xem ảnh validation narrow.
- Điều chỉnh skip link dùng focus-visible sau rà ảnh để tránh hiện khi focus bằng chuột/chạm; foundation keyboard E2E chạy lại đạt 2 tests. Chưa có Inbox/read notifications, chưa gọi đây là realtime.

### Bằng chứng T2.1 — 2026-11-09

- Read/access services, Inbox/sent/Job history, notification list/mark-read và protected routes `/inbox`, `/notifications`, `/submissions/[submissionId]`; deep link hiển thị chính xác Track/ranges, không có nút Matrix chưa triển khai.
- Submission cursor dùng tuple timestamp/UUID lấy trực tiếp từ hàng DB, không serialize timestamp microseconds thành Date làm seek cursor. Notification cursor riêng theo recipient. Response Zod chỉ xuất DTO cần thiết, không xuất request hash.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (13 tests), `pnpm build` đạt; 9 integration tests đạt. Inbox test có ba bản ghi cùng timestamp microseconds, phân trang không mất/trùng; kiểm tra recipient, mark-read idempotent, outsider cùng nhóm không mở được submission.
- Auth E2E toàn bộ đạt 10 tests (6 prototype skip), mở rộng hành trình hai người sang Inbox → phạm vi hai Track → notifications → mark-read → refresh → deep link. Sau sửa boundary GET, chạy lại riêng submission E2E desktop/narrow đạt.
- Framework request APIs được đọc ngoài application error boundary, tránh nuốt tín hiệu prerender của Next; không đưa Next navigation runtime vào Node integration tests. Các lượt test lỗi trước sửa đã được chạy lại đạt. Chưa có SSE/feedback.

### Bằng chứng T3.2 và nghiệm thu M11 — 2026-11-09

- Replay contract có high watermark theo recipient, seek tối đa 50 event, version 1 và query keys công khai. SQL permission contracts groups/jobs giúp Inbox/notification/mark-read/replay kiểm tra lại role/assignment bằng DB, không dựa vào quyền cache. Không triển khai SSE hoặc business rules feedback trong contract này.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (13 tests), `pnpm build` đạt trên source cuối. Integration 9 tests đạt, bổ sung replay trang 1/các trang tiếp, cursor tương lai, giả lập thu hồi role không còn đọc/mark-read/replay, double-click cùng key đồng thời trả cùng ID và không nhân log/event.
- Auth E2E toàn bộ source hiện tại đạt 10 tests desktop/narrow, 6 prototype tests skip đúng cấu hình. Hai người hoàn thành gửi nhiều Track → QC Inbox → đúng phạm vi → đọc thông báo → refresh/deep link; phần pending bị chặn gửi trùng, phần mới gửi được.
- Chưa migrate DB dev, rebuild/deploy Docker hiện có, nghiệm thu backup/restore hoặc realtime. Không thêm dependencies/đổi lockfile/push. Activity đã ghi giao dịch; UI đọc log và kết quả Matrix thuộc M12.
- M12 chờ xác nhận chuyển trạng thái/thời điểm feedback trong decision log; M13 còn chờ mục tiêu tải. Mọi task M11 đã có kiểm chứng và commit riêng, không đánh dấu M12–M14 hoàn tất.
