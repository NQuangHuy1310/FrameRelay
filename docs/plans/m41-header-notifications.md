# M41 — Thông báo trên header

Tham chiếu [kiến trúc](../ARCHITECTURE.md).

## Phạm vi và tích hợp

- Gỡ mục Thông báo khỏi sidebar. AppShell nhận slot actions; tầng app kiểm tra session và ghép chuông của feature, giữ chiều phụ thuộc app → features → shared.
- Popover chuông và route `/notifications` dùng cùng feed và infinite query, key theo user. Cuộn gần cuối nối trang bằng cursor, giữ danh sách khi lỗi và có nút tải thêm/thử lại.
- Item phân biệt đã đọc/chưa đọc bằng chữ và màu; mark-read dùng API idempotent hiện tại. Chỉ cập nhật sau khi server xác nhận; đồng bộ query sau mutation.
- API trả thêm tổng chưa đọc trong toàn bộ phạm vi được phép, độc lập cursor. Không sửa schema/migration; giữ transaction writer/replay và HTTP, chưa triển khai SSE.

## Kiểm chứng

- Integration DB test: tổng chưa đọc không phụ thuộc trang, mark-read retry không giảm hai lần, người ngoài/thu hồi quyền không thấy dữ liệu.
- E2E source desktop/narrow: chuông trên header, sidebar không có mục thông báo, đã đọc giữ sau reload, infinite scroll nối trang và lỗi tải thêm thử lại giữ item cũ, keyboard Escape/focus.
- Chạy lint, typecheck, unit, build và browser tests liên quan; ghi kết quả thực tế sau thực hiện.

## Kết quả kiểm chứng 2026-11-10

- `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`: đạt ở source cuối, 14 unit tests.
- `TEST_DATABASE_URL=…/framerelay_test pnpm test:integration`: 15/15 đạt. Tổng chưa đọc được kiểm tra qua nhiều trang, sau mark-read/retry và sau thu hồi role.
- Lượt E2E đầu gồm foundation/theme/notification/submission: 12 đạt, 2 prototype bỏ qua. Log phát hiện hydration ở badge dù suite chưa bắt lỗi này; đã thêm snapshot hydration và bắt `pageerror` trong hành trình submission.
- Sau đổi item sang icon check, lượt E2E phát hiện selector link cũ không còn khớp do metadata nằm cùng link. Đã sửa selector theo tên có nội dung và chạy lại notification/submission desktop/narrow: 4/4 đạt, không có pageerror.
- `notifications.spec.ts` dùng session thật trên DB test, giả lập API notification 45 item để kiểm chứng cuộn 20→40→45, lỗi 503/retry giữ item, badge/mark-read/reload, Escape trả focus, deep link và không tràn ngang. `submissions.spec.ts` kiểm tra mark-read/deep link với notification thật và DB thật. Đã xem ảnh popover mobile.

## Giới hạn

Chưa triển khai SSE; badge cập nhật khi mount/focus/mở feed/tải lại hoặc mutation. Chỉ workflow `submission.ready` hiện có writer gọi thực tế; `feedback.ready` có schema/reader/UI nhưng workflow tạo feedback notification chưa triển khai. Infinite query giữ các trang đã tải trong cache; không bổ sung virtual hóa DOM cho danh sách này. Không thay schema/migration hoặc thêm dependency.

## Bổ sung ngữ cảnh Job

- Trang đầy đủ và popover dùng chung item có tên Job, Task, nhóm, Annotator và QC. Tên lấy từ dữ liệu hiện tại; không chứa email hay ID nội bộ.
- App orchestration ghép trang notification đã phân quyền với contract đọc metadata của submissions, tránh tạo vòng phụ thuộc notifications ↔ submissions. Contract chỉ đọc tối đa 50 lượt gửi theo session, recipient và assignment hiện tại.
- Tách DTO danh sách có context khỏi record dùng cho writer/replay/mark-read. Mutation giữ context khi cập nhật readAt. `feedback.ready` chỉ ghi “Cần sửa” khi trạng thái lượt gửi là `changes_requested`; không suy diễn chỉ từ loại event.
- Kiểm chứng metadata nhiều Job, ngữ cảnh không mất sau mark-read, quyền người ngoài/thu hồi role; E2E trang đầy đủ và popover desktop/narrow với tên dài.

### Kết quả bổ sung ngữ cảnh 2026-11-10

- Lint/typecheck/14 unit/build đạt; 16 integration đạt, bao gồm test mới ghép metadata hai Job/Task, đúng cặp Annotator/QC, giữ context sau đọc và không lộ dữ liệu khi ngoài quyền/thu hồi role.
- Submission E2E DB thật desktop/narrow: 2/2 đạt với tiêu đề chứa tên Job. Notification E2E fixture desktop/narrow: 2/2 đạt sau sửa response giả lập mark-read để khớp record API (không có context).
- Đã kiểm tra ảnh trang đầy đủ desktop/narrow; tiêu đề Cần QC/Cần sửa, Task/nhóm và tên Annotator/QC hiển thị, tên dài xuống dòng. Metadata xuất hiện cả trang đầy đủ lẫn popover; không có pageerror.
- Không thay đổi workflow phát sinh feedback notification. Nhánh “Cần sửa” được kiểm chứng bằng fixture, không khẳng định có phát sinh event feedback trong workflow thật.
