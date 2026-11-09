# M27 — Tinh gọn feature Jobs

Ngày: 2026-11-09. Trạng thái: hoàn tất 2026-11-09 theo yêu cầu người dùng.

## Phạm vi và cách làm

Tuân thủ [kiến trúc](../ARCHITECTURE.md), giữ API, quyền server, routes và hành vi giao diện hiện tại. Giữ các thay đổi ma trận Job đang có trong workspace.

- T1: gom query keys, danh mục và cấu hình Matrix vào `src/features/jobs/const/`; cập nhật mọi import, kể cả consumer submissions.
- T2: tập trung queries/mutations trong hooks; hook form sở hữu validation, callback và điều hướng; hook màn hình sở hữu chọn Task/dialog, phân trang, grid API và nháp ô.
- T3: dùng chung vùng lỗi/thử lại và footer form; bỏ UI Track cũ không có consumer, hook catalog không dùng; gom test range/schema mà giữ assertions nghiệp vụ.
- T4: cập nhật kiến trúc, chạy lint/typecheck/unit/build/E2E. Không thay DB nên không cần DB integration. E2E Job thật cần DB test riêng; báo rõ nếu môi trường chưa đủ.

## Điểm tích hợp

TanStack Query giữ nguyên query keys/invalidation. MatrixGrid tiếp tục qua contract props, tải động; Map nháp chỉ sống trong phiên trang, không ghi DB. Snapshot hydration giữ loading khi breadcrumb đã nạp cache.

## Kiểm chứng

- `pnpm lint`, `pnpm typecheck`, `pnpm build`: đạt trên bản cuối.
- `pnpm test`: 11 files, 30 tests đạt. Test range chuyển vào `schemas.test.ts`, giữ toàn bộ assertions; test ma trận giữ nguyên.
- `AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e`: 18 đạt, 6 prototype skip đúng cấu hình trên desktop/narrow; server mới cổng 3109 và DB test riêng cổng 5433.
- Sau chỉnh callback thành công để giữ hành vi khi component unmount, chạy lại lint/typecheck/unit/build và E2E riêng `tests/e2e/jobs.spec.ts`: 2/2 đạt (desktop/narrow). Hành trình kiểm tra Task/Job, breadcrumb/hydration, nháp ma trận, đổi vùng và refresh.
- Prettier cho feature và consumer đổi import: đạt; `git diff --check` và links nội bộ của tài liệu cập nhật: đạt.
- Không đổi server/DB nên không chạy DB integration riêng. Không thêm dependency, không thay lockfile; các thay đổi có sẵn của workspace được giữ.
