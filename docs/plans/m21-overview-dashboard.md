# M21 — Dashboard tổng quan minh họa

Ngày: 2026-11-09. Trạng thái: hoàn tất 2026-11-09.

## Phạm vi đã duyệt

Người dùng yêu cầu tổng quan người, Job, Task, Group bằng Recharts; đã duyệt dữ liệu minh họa và xác nhận Task là lượt gửi QC (Submission), kể cả lượt gửi lại. Phạm vi này bổ sung UI tổng quan trước khi các module nghiệp vụ có dữ liệu thật; chưa triển khai thống kê năng suất/KPI hoặc backend.

## Cách thực hiện

Theo [kiến trúc](../ARCHITECTURE.md), giữ route mỏng và code trong `src/features/overview/`. Server Component giữ heading; Client Component quản lý bộ lọc Group và biểu đồ. Fixture tách riêng, tổng hợp thẻ/bảng/biểu đồ từ cùng nguồn để tránh lệch số. Dữ liệu minh họa không mô phỏng quyền truy cập hoặc kết nối database. Số người trong fixture mỗi Group không trùng nhau; khi nối dữ liệu thật phải đếm user phân biệt theo phạm vi được phép xem.

- T1 — Thêm Recharts theo yêu cầu, xây thẻ thống kê, bộ lọc Group, biểu đồ Job theo Group và Task theo trạng thái; có bảng đối chiếu và nhãn minh họa luôn hiển thị.
- T2 — Cập nhật yêu cầu, quyết định và kiến trúc để phân biệt UI minh họa với dữ liệu thật.
- T3 — Kiểm tra tổng hợp/bộ lọc bằng unit tests; browser desktop/mobile, bàn phím, zoom 200%, không lỗi hydration/tràn ngang; chạy lint, typecheck, test và build.

## Điểm tích hợp và giới hạn

Không sửa schema, migration, auth hoặc SSE. Khi các feature nghiệp vụ sẵn sàng, thay fixture bằng dữ liệu đã authorize tại server và validate ở trust boundary; không đưa repository feature khác vào client. Trạng thái biểu đồ chỉ mô tả mẫu giao diện, chưa xác lập state machine của Submission.

## Kiểm chứng

- `pnpm lint`, `pnpm typecheck`, `pnpm test` (10 tests) và `pnpm build`: đạt.
- `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3215 pnpm test:e2e`: 2 tests dashboard desktop/narrow đạt; 6 tests prototype Matrix bỏ qua đúng cấu hình vì không bật adapter M08.
- Browser dùng standalone production build từ source vừa sửa trên cổng riêng, không dùng server cổng 3000. Đã xem ảnh desktop 1440px, mobile 375px và CSS zoom 200%; bộ lọc, skip link, số liệu, assets local và không tràn ngang được kiểm tra.
- CSS Module không xuất class đúng với loader Turbopack hiện tại; dùng stylesheet feature có tiền tố `overview-` và container queries. Không thay cấu hình loader dùng chung. Biểu đồ Job dùng thanh ngang để nhãn nhóm dễ đọc ở vùng hẹp.
- `git diff --check` và kiểm tra đường dẫn liên kết tài liệu thay đổi: đạt. Không chạy integration DB vì không thay hành vi database.
- Chưa nối dữ liệu thật; không kiểm chứng quyền truy cập hoặc thống kê nghiệp vụ qua fixture.

## Kiểm chứng sau tích hợp vào main — 2026-11-09

- Đổi mã milestone từ M15 sang M21 vì main đã có M15 cho nền tảng UI. Giữ các luồng auth, nhóm và sidebar hiện có; dashboard minh họa hiển thị ở `/` khi chưa đăng nhập.
- `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (20 tests) và `pnpm build`: đạt.
- `pnpm test:e2e`: 4 tests desktop/narrow đạt trên dev server riêng cổng 3109 từ source đã merge, gồm dashboard và sidebar; 16 tests auth/prototype bỏ qua theo cấu hình mặc định. Không chạy integration DB vì không đổi hành vi database.
- `git diff --cached --check`: đạt.

## Sửa route tổng quan sau đăng nhập — 2026-11-09

Route `/` render dashboard minh họa cho cả người đã và chưa đăng nhập; danh sách nhóm giữ tại `/groups` với session guard hiện có. Bỏ nhánh chọn GroupsPage theo session ở trang chủ. E2E auth kiểm tra dashboard khi đã đăng nhập và vẫn mở được trang nhóm.

Bộ lọc Group dùng `Select` tại `src/shared/components/ui/select.tsx` theo yêu cầu; giữ nhãn liên kết với trigger, giá trị có tên nhóm, chiều cao chạm 44px và lọc fixture như trước. E2E chọn nhóm bằng chuột/chạm và mở/đóng popup bằng bàn phím, kiểm tra trả focus về trigger.

Overview dùng `PageHeader` và `PageLayout` chung như các màn hình nghiệp vụ; bỏ heading/eyebrow riêng để đồng bộ kiểu chữ và khoảng cách.

Kiểm chứng bản sửa: lint/typecheck, 20 unit tests và production build đạt. E2E có `AUTH_E2E=1`, DB test cổng 5433 và `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3109`, chạy `auth.spec.ts`/`foundation.spec.ts` với `--grep 'signed-in overview|shell' --workers=1`: 6 tests đạt trên desktop/narrow, gồm route khi đã đăng nhập và bộ lọc Select. Server test dùng build hiện tại, tách khỏi dev server cổng 3000. Lượt E2E toàn bộ chạy song song trước đó có lỗi đăng ký và timeout ở các hành trình auth; chưa nghiệm thu lại toàn bộ suite, kết quả 6 tests chỉ xác nhận phạm vi sửa này.
