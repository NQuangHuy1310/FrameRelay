# M45 — Đồng bộ dữ liệu Job realtime

Trạng thái: **đã nghiệm thu ngày 2026-12-22**. Ngày lập: 2026-12-22. Người dùng đã chọn phạm vi A (chỉ đồng bộ dữ liệu Job).

Tham chiếu [kiến trúc hiện tại](../ARCHITECTURE.md), [contract realtime](../engineering/realtime.md), [decision log](../decisions.md), [kiểm thử](../engineering/testing.md) và [M13](m13-realtime-recovery.md).

## Mục tiêu

Annotator, QC và owner cùng mở một Job thấy thay đổi của nhau trong khoảng 2 giây, không phải chờ polling. Nội dung đang nhập không bị mất hoặc ghi đè âm thầm.

**Trong phạm vi:** kết quả QC/báo sửa/xác nhận, tiến độ frame, hoàn thành và gửi QC, ghi chú, thêm ID, cấu hình batch; Matrix, tiến độ, lịch sử, lịch sử lượt gửi, hàng đợi và badge liên quan.

**Ngoài phạm vi:** workflow `feedback.ready` (M12), Web Push, con trỏ/ô đang chọn của người khác, đồng bộ từng ký tự ghi chú, danh sách nhóm/Task/Job, dashboard tổng quan. Không thêm chuông hoặc popup khi sửa ô.

## Hiện trạng trước M45

- [SSE](../../src/features/notifications/server/stream.ts) và [listener](../../src/features/notifications/server/listener.ts) đã chạy cho notification. Mỗi NOTIFY đánh thức mọi stream, mỗi stream đọc DB một lượt; không phù hợp để dùng nguyên cho từng lần sửa ô.
- [recordActivity](../../src/features/activity/server/write-contract.ts) được gọi trong transaction của mọi thao tác ghi thuộc phạm vi. Các nhánh retry không đổi dữ liệu không ghi activity nên cũng không phát tín hiệu.
- [Reader Matrix](../../src/features/jobs/server/object-page.ts) có thể tạo Track lười khi đọc nhưng không ghi activity. Giữ nguyên: nếu việc đọc phát tín hiệu sẽ tạo vòng lặp tải lại.
- [Matrix](../../src/features/qc-matrix/hooks/use-job-review.ts) polling 10 giây, [hàng đợi](../../src/features/submissions/hooks/use-work-queue.ts) 30 giây; badge sidebar không polling.
- [Autosave ghi chú](../../src/features/jobs/track-note-autosave.ts) đã giữ nháp và revision gốc khi dữ liệu mới về. Giữ nguyên cơ chế này.

### Lỗi ghi đè có sẵn, realtime sẽ làm dễ gặp hơn

[Commit của editor QC](../../src/features/jobs/hooks/use-job-matrix.ts) lấy revision **mới nhất trong cache tại lúc lưu**, không phải lúc mở editor. Nếu QC đang mở ô, Annotator báo đã sửa và Matrix tải lại, lần lưu của QC mang revision mới nên qua được kiểm tra và đưa ô từ `fixed` về `open` ([transition](../../src/features/qc-matrix/review-transition.ts)). Với polling 10 giây lỗi này hiếm; tải lại tức thời khiến nó xảy ra thường hơn. Vì vậy T1 phải xong trước khi bật realtime.

## Thiết kế

```text
Mutation → recordActivity + pg_notify(jobId) → commit
  → listener chung (kênh riêng) → xác định người được xem Job, một lần/tín hiệu
  → SSE hiện có: event job-changed {version, jobId}
  → client gom tín hiệu → invalidate query đang mở → API HTTP kiểm tra quyền
```

| Vấn đề | Quyết định | Lý do |
| --- | --- | --- |
| Loại tín hiệu | Tín hiệu tạm, chỉ có `jobId`; không lưu bảng | DB nghiệp vụ là nguồn bền vững; tải lại là đủ bù. Không cần migration |
| Kênh PostgreSQL | `framerelay_job_changes`, cùng một pg Client với kênh cũ | Không đánh thức đường đọc notification; vẫn một listener/process |
| Kết nối trình duyệt | Dùng lại endpoint SSE hiện có | Tránh nhân đôi kết nối, đang giới hạn 8/tài khoản |
| Vị trí contract | `features/jobs/server/change-contract.ts`: tên kênh, publish, đọc người được xem | Quy tắc quyền thuộc jobs; activity và notifications đã phụ thuộc jobs |
| Người nhận | Owner và cặp được gán còn đúng role | Khớp `readJobAccess`; dữ liệu thật vẫn được kiểm tra lại qua HTTP |
| Tải bù | Server gửi `job-sync` sau khi LISTEN sẵn sàng cho stream đó; client tải lại dữ liệu đang mở | Đóng khoảng trống giữa lần tải đầu và lúc LISTEN hoạt động; dùng chung cho reconnect. Không dùng cursor notification cho Job |

### Client

- Bộ gom riêng, tạo từ [app runtime controller](../../src/app/notification-runtime-controller.ts): Matrix/lịch sử/lượt gửi chờ 300 ms sau tín hiệu đầu, cách nhau tối thiểu 1 giây; hàng đợi và badge tối thiểu 2 giây. Tín hiệu liên tục không được đẩy lùi lần tải vô hạn.
- Nếu query đang tải hoặc đang nối trang, đợi xong rồi tải lại một lượt. Không hủy request cuộn thêm, không bỏ qua tín hiệu đến giữa lúc đọc.
- Tab ẩn chỉ ghi nhận Job đã đổi và tải khi hiện lại. Chuông và desktop notification giữ hành vi hiện tại.
- Xác minh tài khoản một lần mỗi lượt gom, không phải mỗi tín hiệu.
- Kết nối SSE tốt: polling Matrix giãn thành 60 giây, hàng đợi giữ 30 giây. SSE mất hoặc bị từ chối do vượt 8 kết nối: controller làm mới dữ liệu Job mỗi 10 giây khi tab hiện, để không kém hiện trạng.
- Tab vừa ghi cũng nhận lại tín hiệu của chính nó; chấp nhận tối đa một lượt tải thừa mỗi đợt. Không lọc theo user vì tab khác của cùng tài khoản cần cập nhật.

### Giới hạn chấp nhận

- Tín hiệu không bền vững và không bảo đảm đúng một lần; `job-sync` và polling dự phòng bù lại.
- Khi đọc người nhận từ DB lỗi, ghi log có cấu trúc và bỏ tín hiệu đó; polling tối đa 60 giây sẽ bù.
- Sau logout, stream có thể còn tới nhịp kiểm tra 15 giây; trong khoảng đó chỉ có thể lộ `jobId`, không có nội dung Job.
- Mỗi lần làm mới tải lại mọi trang Matrix đã cuộn. Đo ở T5 trước khi cân nhắc tải từng phần.

## Tasks

Thực hiện tuần tự. Mỗi task chỉ đánh dấu xong khi có bằng chứng.

| Task | WHAT | WHERE | VERIFY |
| --- | --- | --- | --- |
| T1 | Giữ revision từ lúc mở editor QC, dùng khi lưu; conflict báo rõ và không ghi đè | `qc-matrix/components/matrix-grid.tsx`; `jobs/hooks/use-job-matrix.ts` | E2E: QC mở ô, Annotator báo sửa, Matrix tải lại, QC lưu → 409 và ô vẫn `fixed`. Lưu bình thường/bàn phím không đổi |
| T2 | Contract tín hiệu và phát trong transaction | `jobs/server/change-contract.ts`; `activity/server/write-contract.ts` | Integration: đủ các thao tác trong phạm vi phát đúng Job; rollback, retry không đổi và GET Matrix không phát |
| T3 | Listener hai kênh, gom theo Job, lọc người nhận, `job-changed`/`job-sync` | `notifications/server/listener.ts`; `notifications/server/stream.ts` | Integration: cặp và owner nhận, người ngoài/role thu hồi không nhận; một listener; restart có `job-sync`; client chậm và cleanup; notification cũ không đổi |
| T4 | Nhận event, bộ gom, tab ẩn, dự phòng 10 giây và giãn polling | `notifications/notification-stream-client.ts`; `app/`; `qc-matrix/hooks/use-job-review.ts` | Unit: tín hiệu liên tục, đến giữa lúc tải, đang nối trang, tab ẩn, offline, dispose |
| T5 | Nghiệm thu nhiều người và đo tải | `tests/e2e/`; `tests/integration/` | Các tiêu chí bên dưới; ghi máy, tần suất, p95 và số request |
| T6 | Đồng bộ tài liệu theo code đã kiểm chứng | `ARCHITECTURE.md`; `realtime.md`; `testing.md`; `decisions.md`; roadmap | Sửa mô tả cũ rằng SSE chưa hoạt động và polling 10 giây; ghi đúng checks đã chạy |

## Tiêu chí nghiệm thu

1. Hai tài khoản mở cùng Job: đánh lỗi, báo sửa, xác nhận, tiến độ, ghi chú và cấu hình batch hiện ở phía còn lại không cần tải trang.
2. Mục tiêu đề xuất: 10 người/20 tab, ít nhất 95% thay đổi hiện trong 2 giây. Đo từ lúc bắt đầu request, cùng cách đo cận trên của M13; test phải phân biệt được với polling.
3. Ghi chú đang gõ, editor đang mở, vị trí cuộn, trang đã tải, kích thước hàng/cột và focus được giữ khi dữ liệu mới về.
4. Mất mạng hoặc restart listener/app: dữ liệu tự khớp lại sau khi kết nối, không cần sửa thêm lần nữa.
5. Người ngoài Job không nhận tín hiệu; nhiều Job không làm mới nhầm nhau.
6. Sửa ô không tăng số chuông, không tạo popup.
7. Sửa liên tục không gây vòng lặp tải lại và vẫn cuộn thêm ID được.

Chạy `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`; integration trên DB test riêng; E2E source hiện tại gồm các hành trình Matrix, ghi chú, thông báo và hàng đợi hiện có. Không thêm dependency, migration hoặc service.

## Bằng chứng nghiệm thu 2026-12-22

- `pnpm lint`, `pnpm typecheck`, `pnpm test` (28 bài) và `pnpm build` đạt. PostgreSQL test riêng chạy `pnpm test:integration`, 20/20 bài đạt.
- E2E Matrix trên desktop/narrow kiểm tra trạng thái báo lỗi, báo sửa, xác nhận, tiến độ, batch và ghi chú giữa hai tài khoản. Editor giữ nháp, vị trí ngang, chiều rộng và chiều cao ô khi dữ liệu mới về. Lưu revision cũ trả 409, ô vẫn `fixed`. Tab offline nhận lại trạng thái sau reconnect. Bài desktop nối trang giữ vị trí cuộn và tải đủ 120 ID khi có tín hiệu đến giữa request.
- Hồi quy hàng đợi kiểm tra cả cập nhật qua SSE lẫn khả năng giữ lỗi trang tiếp theo để người dùng thử lại. Kiểm thử SSE bao gồm người ngoài, role bị thu hồi, restart listener, thông báo replay và client chậm. Qua bộ hồi quy và các lượt chạy lại, 24 kịch bản desktop/narrow đạt. Hai kịch bản chỉ dành cho desktop được bỏ qua trên narrow. Trang chi tiết lượt gửi dùng cùng trạng thái tải giữa server và lần hydrate đầu tiên kể cả khi breadcrumb đã nạp query.

### Đo tải Matrix

Chromium headless desktop trên Apple M3 Pro 12 lõi, RAM 36 GiB, Darwin 25.6.0, Node 24.21.0, Next dev chạy source hiện tại và PostgreSQL test local. Có 10 tài khoản, 20 tab hiển thị, 5 Job, mỗi Matrix một trang. Đợi các tab nhận `job-sync` và tải bù ban đầu trước khi bắt đầu đếm. Gửi 30 lần ghi QC tuần tự trong 24,876 giây, trung bình 1,21 lần/giây. Đo từ trước PATCH đến lúc nhìn thấy chữ cập nhật trong ô.

| Chỉ số | Kết quả |
| --- | ---: |
| Lần hiển thị trong 2 giây | 120/120 |
| p95 | 839 ms |
| Chậm nhất | 848 ms |
| GET Matrix | 120 |
| GET chi tiết Job | 120 |
| GET hàng đợi/badge | 120 |
| GET kiểm tra session | 152 |
| GET nhầm Job | 0 |

Mỗi giá trị thay đổi được quan sát trên cả bốn tab của Job tương ứng. Số đo phản ánh Matrix một trang với tải tuần tự trên máy local. Khả năng giữ nhiều trang đã cuộn được kiểm tra bằng bài E2E riêng.
