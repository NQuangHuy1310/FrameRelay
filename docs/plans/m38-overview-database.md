# M38 — Tổng quan từ database

Trạng thái: hoàn tất phạm vi, 2026-11-09. Tham chiếu [kiến trúc](../ARCHITECTURE.md).

## Phạm vi và tích hợp

Thay fixture dashboard bằng GET `/api/overview`, xác minh session và membership hiện tại. Giữ trang `/` công khai; khách thấy lời mời đăng nhập, không nhận số liệu. TanStack Query quản lý tải/lỗi/thử lại và refetch; bộ lọc dùng dữ liệu trả về.

Groups cung cấp contract tổng hợp thành viên, Jobs cung cấp scope đọc owner/cặp hiện có và số Job, Submissions cung cấp số lượt theo trạng thái DB. Overview chỉ ghép DTO qua các contract hẹp, không đọc schema riêng của feature khác. Tổng người tham gia loại trùng user giữa nhóm; từng nhóm đếm membership. `pending` → Chờ QC, `changes_requested` → Cần sửa, `accepted` → Đã QC. Không suy diễn trạng thái submission từ ô Matrix; workflow hiện tại có thể vẫn giữ lượt pending sau khi QC ô.

Không đổi schema, migrations, dependencies hoặc quyền nghiệp vụ. Có trạng thái chưa có nhóm và không có lượt gửi.

## Công việc và kiểm chứng

- T1: triển khai contracts/API; integration DB test kiểm tra owner/cặp/người ngoài, loại trùng thành viên, ba trạng thái và thu hồi membership.
- T2: nối dashboard, bỏ fixture sản phẩm, giữ lọc/biểu đồ/bảng; unit tổng hợp, E2E khách và tài khoản có dữ liệu thật.
- Chạy lint, typecheck, test, build, integration và E2E liên quan; ghi đúng giới hạn môi trường nếu không chạy được.

## Kết quả kiểm chứng — 2026-11-09

- `pnpm lint`, `pnpm typecheck`, `pnpm test`: đạt; 7 files/17 unit tests.
- `FRAMERELAY_E2E=1 pnpm build`: đạt production build; output `.next-e2e` tách khỏi dev server người dùng trên cổng 3000. Lần build trong sandbox trước đó không hoàn tất đã được dừng; kết quả nghiệm thu là build cuối sau toàn bộ thay đổi.
- `TEST_DATABASE_URL=…/framerelay_test pnpm exec tsx --conditions=react-server --test tests/integration/overview.test.ts`: 1 integration test đạt trên DB test cổng 5433. Bao gồm session thiếu, nhóm rỗng, owner/cặp/không được gán, ba trạng thái, loại trùng 5 người giữa 2 nhóm và thu hồi membership owner.
- `AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e tests/e2e/foundation.spec.ts tests/e2e/overview.spec.ts tests/e2e/auth.spec.ts --grep 'shell|breadcrumb|overview' --workers=1`: 12 tests đạt desktop/narrow. Server source hiện tại cổng 3109; kiểm tra dữ liệu thật qua API, lọc, refresh, bàn phím, zoom 200%, lỗi/retry, empty state và khách. Đã xem ảnh hai viewport. Lần chạy trước vướng selector alert của Next.js đã sửa và chạy lại toàn bộ nhóm tests này đạt.
- `git diff --check`: đạt. Không chạy toàn bộ integration/E2E ngoài phạm vi overview; không nghiệm thu feedback/SSE hoặc KPI năng suất.

## Files và ranh giới

Source thay đổi trong `src/features/overview/`, ba `server/overview-contract.ts` của Groups/Jobs/Submissions và adapter `src/app/api/overview/route.ts`. Tests tại `tests/integration/overview.test.ts`, `tests/e2e/overview.spec.ts`; cập nhật assertions cũ ở `auth.spec.ts`/`foundation.spec.ts`. Tài liệu cập nhật kiến trúc, roadmap, chỉ mục và hướng dẫn design/testing. Không đổi manifest, lockfile hoặc migration. Các thay đổi đã có của người dùng ngoài phạm vi được giữ nguyên.
