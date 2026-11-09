# M25 — Điều hướng Job trong nhóm và gỡ giao diện cũ

Ngày: 2026-11-09. Trạng thái: hoàn tất trong phạm vi yêu cầu.

## Phạm vi và cách triển khai

- Chuyển entry point Job tới `/groups/[groupId]/jobs/[jobId]`, cập nhật liên kết từ danh sách Task, dialog thành viên, tạo Job và breadcrumb lượt gửi.
- URL `/jobs/[jobId]` chuyển tiếp sau khi đọc Job có kiểm tra quyền. Route mới kiểm tra đúng Group của Job, giữ session, loading và lỗi truy cập.
- Gỡ phần nội dung Job cũ: header, gửi QC, lịch sử, Track/form Track và catalog lỗi. Giữ khung ứng dụng và breadcrumb Group → Task → Job để chuẩn bị giao diện mới.
- Giữ nguyên API, dữ liệu và component nghiệp vụ chưa dùng; không thay schema hoặc workflow server. Theo ranh giới [kiến trúc](../ARCHITECTURE.md), app sở hữu route và feature jobs sở hữu contract kiểm tra quyền đọc Job.

## Kiểm chứng

Chạy lint, typecheck, unit, build và E2E nguồn hiện tại. Cập nhật hành trình Job để xác nhận đường dẫn mới, chuyển tiếp URL cũ, breadcrumb quay lại đúng Task và nội dung cũ không còn. Hành trình submission dùng API để chuẩn bị dữ liệu vì form gửi QC đã gỡ khỏi Job. Auth E2E cần DB test riêng; ghi rõ nếu chưa chạy.


## Kết quả — 2026-11-09

- Đã cập nhật các entry points và chuyển tiếp URL cũ; route mới xác minh quyền và Group trên server, trả trang trống. Đã gỡ JobPage/workspace cũ; không còn import form gửi QC, lịch sử hoặc Track từ route Job.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (24/24) và `pnpm build`: đạt. Prettier các file code đổi và `git diff --check`: đạt.
- `AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e tests/e2e/jobs.spec.ts tests/e2e/submissions.spec.ts tests/e2e/foundation.spec.ts --workers=2`: 10/10 đạt trên desktop/narrow, dùng process nguồn hiện tại cổng 3109, DB test riêng. Xác nhận Job mở từ danh sách nhóm, tên nhóm trên breadcrumb, URL cũ chuyển tiếp, Group sai trả trang không tìm thấy, quay lại đúng Task, QC đọc và nội dung Job trống. Inbox/thông báo/API submission tiếp tục đạt.
- Lượt đầu assertion DOM rỗng thất bại do Next giữ trang trước trong Activity ẩn; đổi sang accessible snapshot để xác nhận nội dung hiển thị trống. Đã xem ảnh `job-workspace.png`: chỉ còn khung ứng dụng và breadcrumb.
- Không đổi schema hoặc logic DB nên không chạy integration. Không chạy toàn bộ auth/prototype E2E; chỉ chạy ba bộ liên quan nêu trên. Log dev còn hydration mismatch tại `GroupPage`/`PageHeader`, vấn đề đã ghi nhận trước đợt này; lượt cuối không ghi cảnh báo tại route Job mới. Không coi các bài hành trình đạt là xác nhận mọi trang không có lỗi hydration.


## Sửa hydration theo phản hồi người dùng — 2026-11-09

- Nguyên nhân: GroupWorkspace/GroupPage SSR không có query data nên render PageLoading. Trên client, cache nhóm có thể được điền từ mutation/breadcrumb trước khi boundary streaming hydrate, khiến GroupPage render ngay PageLayout và khác HTML server.
- Cách sửa: đặt snapshot hydration ở GroupWorkspace bằng `useSyncExternalStore`, server snapshot luôn `false`, client snapshot `true`. Server và client trong lần hydrate đầu cùng render PageLoading; sau đó mới dùng query data. Không xóa cache, tắt SSR toàn app hoặc bỏ qua cảnh báo. Cơ chế snapshot theo [tài liệu React](https://react.dev/reference/react/useSyncExternalStore#adding-support-for-server-rendering).
- Bổ sung assertion `pageerror` rỗng cho hai session trong `jobs.spec.ts`. Chạy trước sửa trên desktop: thất bại đúng lỗi hydration GroupPage/PageHeader, xác nhận bài hồi quy bắt được lỗi.
- Sau sửa: `pnpm lint`, `pnpm typecheck`, `pnpm test` (24/24), `pnpm build`, Prettier hai file code và `git diff --check` đạt. Auth E2E trên DB test riêng với bốn bộ `jobs.spec.ts`, `groups.spec.ts`, `submissions.spec.ts`, `foundation.spec.ts`: 12/12 đạt trên desktop/narrow; hai session không có `pageerror`, log server không còn `Hydration failed`/`Uncaught Error`. Đây là kiểm chứng dev source hiện tại, không phải E2E production hoặc toàn bộ bộ thử auth/prototype. Không đổi DB nên không chạy lại integration.
