# M12 — Matrix thật, feedback và cập nhật đã sửa

Trạng thái: Phase 5; đang triển khai T1.1 sau xác nhận nghiệp vụ. Ngày lập: 2026-11-09.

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

Thực hiện tuần tự theo phụ thuộc. Mỗi task dưới đây là một đơn vị kiểm chứng riêng; chỉ commit/push khi người dùng yêu cầu. Task UI/backend chưa kiểm chứng không được đánh dấu xong. Cập nhật bằng chứng ngay dưới bảng khi hoàn tất.

| Task | WHAT | WHERE | VERIFY | Trạng thái |
| --- | --- | --- | --- | --- |
| T1.1 | Schema ô thưa, mã lỗi, revision và API đọc vùng | `features/qc-matrix/server; app/api; drizzle` | Giới hạn M08; membership; bounds; uniqueness | Hoàn tất 2026-11-09 |
| T1.2 | Nối Matrix/editor vào submission thật | `features/qc-matrix/components; hooks; app` | Loading/error/empty, keyboard/narrow/zoom và refetch | Chưa bắt đầu |
| T2.1 | Lưu kết quả QC có revision và activity | `features/qc-matrix/server` | Concurrent tạo/sửa; mã lỗi hợp lệ; rollback | Chưa bắt đầu |
| T2.2 | Annotator báo đã sửa, bảo toàn lỗi và log | `features/qc-matrix; tests/integration` | Đúng người/quyền, giữ lỗi cũ, chưa xác nhận đạt | Chưa bắt đầu |
| T3.1 | Feedback idempotent và gửi kiểm tra lại | `features/qc-matrix; submissions; notifications` | Vòng hai người hoàn chỉnh; retry; checks DB/E2E | Chưa bắt đầu |

## Quyết định và thiết kế T1.1 — 2026-11-09

Người dùng đã xác nhận workflow tại [decision log](../decisions.md#matrix-feedback-và-kiểm-tra-lại--đã-chốt-2026-11-09). Không còn gate xác nhận M12. Khóa kết quả QC sau feedback; trạng thái xử lý do Annotator cập nhật riêng, giữ mã lỗi. Lượt kiểm tra lại mới liên kết lượt cũ, có thể gửi một phần; bổ sung liên kết và workflow tại T3.1.

T1.1 bổ sung GET `/api/submissions/[submissionId]/matrix` với query frame/Track hữu hạn. Phạm vi lấy từ submission, không lấy toàn bộ Track của Job. `qc_cells` duy nhất theo submission/Track/frame, tách review/resolution/revision; `qc_cell_errors` lưu mã lỗi chuẩn hóa có FK danh mục nhóm. Ranges/cursor/quyền đi qua public contract `submissions/server/matrix-scope.ts`; Matrix không đọc repository riêng của submissions. Schema FK dùng public references thuần. Mỗi lần đọc dùng transaction read-only repeatable-read để scope và kết quả cùng snapshot. Chưa thêm mutation, UI hoặc SSE ở T1.1.

Giữ giới hạn M08: tối đa 200 frame × 50 Track, 32 mã/ô và response 2 MiB; không bỏ dữ liệu khi vượt giới hạn. Cursor thuộc submission, được giữ khi đổi cửa sổ frame. Bounds ngoài Job bị từ chối; frame trong Job ngoài ranges submission trả vùng không có ô. Không tạo trước ô chưa QC. Kiểm chứng integration quyền, bounds/cursor, phân trang, ô thưa, FK/uniqueness/revision và query plan trên DB test; E2E xác nhận HTTP trên source hiện tại.

## Bằng chứng đang triển khai

- T1.1: thêm schema/API, public scope contracts và migration `0008_yellow_retro_girl`; chưa áp migration lên DB dev. Lint/typecheck, 17 unit và 10 integration tests trên DB test riêng đạt, gồm read authorization hiện tại, pagination/ranges, sparse cells, isolation giữa lượt, uniqueness/FK/revision, 413 khi payload vượt 2 MiB và EXPLAIN dùng `qc_cells_region_unique`. Chưa đo lại hiệu năng tổng thể như M08.
- Người dùng chuyển sang yêu cầu dữ liệu xem thử: thêm `scripts/seed-demo.mts`, hướng dẫn README và seed DB local cho tài khoản đã có. Xác minh chạy lại không nhân đôi nhóm; 3 Job, 12 Track, 24 ranges, 5 lượt gửi; chủ tài khoản có 2 thông báo chưa đọc và 1 đã đọc. Không fake feedback hoặc UI Matrix.
- Kiểm chứng cuối: production build đạt; 4 E2E foundation desktop/narrow và 2 hành trình submission desktop/narrow (gồm GET Matrix/no-store/validation) đạt trên build nguồn hiện tại, DB test riêng. Lượt ghép ban đầu mobile bị chặn đăng ký sau desktop; chạy mobile cách ly bằng server mới đạt, không đổi chính sách auth. Server kiểm thử đã dừng; server dev giữ nguyên. Lint/typecheck và 17 unit đạt sau thêm seed. Không commit/push.
- Giới hạn: chưa có UI Matrix nghiệp vụ, API ghi, kiểm tra concurrency mutation hoặc feedback/kiểm tra lại. T1.2–T3.1 còn nguyên trạng thái chưa bắt đầu; chưa đóng M12.
