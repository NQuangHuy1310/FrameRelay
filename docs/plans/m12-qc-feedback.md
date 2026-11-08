# M12 — Matrix thật, feedback và cập nhật đã sửa

Trạng thái: Phase 5; chưa bắt đầu. Ngày lập: 2026-11-09.

## Mục tiêu và phụ thuộc

M08, M10–M11; contract M07 về quyền từng ô, trạng thái, Fixed/kiểm tra lại và submission chồng lặp.

Đây là kế hoạch triển khai, chưa phải hành vi hiện có. Tham chiếu [kiến trúc hiện tại](../ARCHITECTURE.md), [yêu cầu MVP](../product/mvp-requirements.md), [decision log](../decisions.md) và [hướng dẫn kiểm thử](../engineering/testing.md).

## Điểm tích hợp

Matrix không import repository submissions; dùng contract public hoặc orchestration app/server. Ghi thay đổi ô, activity và thông báo liên quan bằng transaction thích hợp. Cập nhật architecture theo code thực tế.

Các đường dẫn feature/route mới bên dưới là vị trí dự kiến; xác nhận tên và contract trước khi viết code. Không thêm dependency, đổi lockfile hoặc cài skill mới mà chưa có phê duyệt tương ứng.

## T1 — Đọc Matrix theo vùng

**WHAT:** Tích hợp prototype đã đạt với truy vấn có membership và phạm vi submission/Job, giới hạn Track/frame và payload; lưu ô thưa, index/uniqueness đúng phạm vi. Danh mục lỗi được đọc từ dữ liệu M10.

**WHERE:** src/features/qc-matrix/; src/app/; drizzle/.

**VERIFY:** Query không tải toàn bộ video; đo trên dữ liệu/máy M08. Frame ngoài phạm vi và Job khác nhóm bị từ chối; ô không tồn tại không tự thành đã QC.

## T2 — Sửa ô và concurrency

**WHAT:** Lưu riêng review status, resolution status và danh sách mã lỗi; hỗ trợ nhiều lỗi, đánh dấu không lỗi, báo đã sửa và kết quả kiểm tra lại theo quyền; báo đã sửa chưa phải QC xác nhận đạt. Cập nhật có điều kiện revision và activity trong transaction; xử lý hai người cùng tạo ô bằng uniqueness, hiện conflict để tải lại.

**WHERE:** src/features/qc-matrix/server/; schemas/hooks/components cùng feature; tests/integration/.

**VERIFY:** Hai session cùng revision chỉ một ghi thành công; không âm thầm overwrite. Fixed giữ lỗi cũ; refresh bảo toàn trạng thái; không phát notification mỗi lần sửa ô.

## T3 — Feedback và vòng xử lý lỗi

**WHAT:** Send feedback theo contract, transaction cập nhật nghiệp vụ + notification/activity và NOTIFY; có idempotency cho retry. Annotator mở đúng phạm vi, sửa ở công cụ ngoài rồi cập nhật từng ô; trạng thái Inbox phản ánh state transitions đã chốt.

**WHERE:** src/features/qc-matrix/; src/features/submissions/; contract src/features/notifications/; src/app/.

**VERIFY:** Hai tài khoản hoàn tất submit → QC nhiều lỗi/không lỗi → feedback → báo đã sửa → gửi kiểm tra lại → QC xác nhận hoặc trả lỗi qua HTTP/refetch. Retry không tạo feedback/notification trùng; không áp thêm bước duyệt chưa chốt.

## Điều kiện qua mốc

Workflow đủ qua HTTP và lưu DB, chưa nghiệm thu realtime. Chạy lint/typecheck/unit/build/E2E, DB integration revision/rollback/idempotency; kiểm tra keyboard, viewport hẹp, zoom 200%, chữ dài.

Trước nghiệm thu, ghi tại đây file thay đổi, checks đã chạy, kết quả và vấn đề còn lại. Chỉ đánh dấu hoàn tất khi có bằng chứng; không coi việc viết plan là hoàn thành triển khai.

## Task chi tiết trước triển khai — 2026-11-09

Thực hiện tuần tự theo phụ thuộc. Mỗi task dưới đây là một đơn vị kiểm chứng và commit local riêng sau khi hoàn tất; không push. Task UI/backend chưa kiểm chứng không được đánh dấu xong. Cập nhật bằng chứng ngay dưới bảng khi hoàn tất.

| Task | WHAT | WHERE | VERIFY | Trạng thái |
| --- | --- | --- | --- | --- |
| T1.1 | Schema ô thưa, mã lỗi, revision và API đọc vùng | `features/qc-matrix/server; app/api; drizzle` | Giới hạn M08; membership; bounds; uniqueness | Chưa bắt đầu |
| T1.2 | Nối Matrix/editor vào submission thật | `features/qc-matrix/components; hooks; app` | Loading/error/empty, keyboard/narrow/zoom và refetch | Chưa bắt đầu |
| T2.1 | Lưu kết quả QC có revision và activity | `features/qc-matrix/server` | Concurrent tạo/sửa; mã lỗi hợp lệ; rollback | Chưa bắt đầu |
| T2.2 | Annotator báo đã sửa, bảo toàn lỗi và log | `features/qc-matrix; tests/integration` | Đúng người/quyền, giữ lỗi cũ, chưa xác nhận đạt | Chưa bắt đầu |
| T3.1 | Feedback idempotent và gửi kiểm tra lại | `features/qc-matrix; submissions; notifications` | Vòng hai người hoàn chỉnh; retry; checks DB/E2E | Chưa bắt đầu |

## Điểm chờ trước triển khai — 2026-11-09

M09–M11 đã hoàn tất. Chờ người dùng xác nhận thời điểm gửi feedback/chuyển trạng thái tại [decision log](../decisions.md#chưa-chốt--chặn-phần-nghiệp-vụ-liên-quan). Phương án đã gửi: QC kiểm tra hết phần gửi mới feedback; không lỗi chấp nhận, có lỗi yêu cầu sửa; Annotator báo Fixed giữ lỗi rồi gửi kiểm tra lại. Chưa ghi nhận đây là quyết định đã chốt; chưa có code hoặc migration Matrix nghiệp vụ.
