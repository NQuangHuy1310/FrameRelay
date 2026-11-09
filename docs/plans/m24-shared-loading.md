# M24 — Loading dùng chung

Trạng thái: hoàn tất 2026-11-09; giới hạn kiểm chứng ghi bên dưới.

## Phạm vi và cách làm

Theo yêu cầu người dùng, thay skeleton cố định hai panel bằng dấu hiệu tải có màu sắc, không mô phỏng cấu trúc từng màn hình. Giữ [ranh giới shared](../ARCHITECTURE.md): component chỉ nhận props, feature tiếp tục quản lý query/error/empty.

- T1: tạo biểu tượng vòng màu bằng CSS và icon Layers3 hiện có; ContentLoading ghép biểu tượng với nhãn trạng thái. PageLoading chỉ cung cấp khoảng trống cho trang; fallback sidebar dùng cùng biểu tượng cỡ nhỏ. Giữ hideLabel cho hồ sơ, thông báo cho trình đọc màn hình và reduced motion.
- T2: cập nhật design system/architecture, chạy lint, typecheck, unit, build và E2E foundation trên source hiện tại. Kiểm tra trực quan desktop/mobile và animation khi reduced motion; không thay DB hoặc thêm dependency.

## Kiểm chứng

- Đã thay loading trang/vùng nội dung/sidebar bằng biểu tượng dùng chung; theo yêu cầu bổ sung tăng vòng mặc định 88 → 104px, compact 64 → 72px, lõi và icon tăng tương ứng.
- `pnpm lint`, `pnpm typecheck`, `pnpm test`: đạt, 24 unit tests trong 10 files. Prettier các file source đã sửa và `git diff --check` đạt.
- `pnpm test:e2e`: 6 foundation tests đạt desktop/narrow; 18 auth/prototype tests skip đúng cấu hình. Không thay DB, không chạy integration/auth E2E.
- Trang xem thử tạm trên source đã kiểm tra 1440px, 375px và landscape 812px, CSS zoom 200%, nhãn ẩn và reduced motion: không tràn ngang, không animation đang chạy khi reduced motion, không pageerror. Đã xem ảnh desktop/mobile. Lượt trực quan này chạy trước bước tăng kích thước cuối; E2E được chạy lại sau bước tăng. Đã gỡ route thử và dừng server.
- Cấu hình Tailwind/Turbopack hiện tại không xuất class của CSS module trong lượt thử; dùng stylesheet toàn cục với tiền tố `loading-mark`, không thay cấu hình hoặc thêm dependency.
- Build trong sandbox bị treo, đã dừng; build ngoài sandbox trước bước tăng kích thước đạt. Build cuối sau bước tăng đạt; không có route xem thử trong production output.
