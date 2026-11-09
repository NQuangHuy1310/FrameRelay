# M16 — Sidebar và menu tài khoản

## Phạm vi

Thu gọn sidebar hiện có theo [kiến trúc](../ARCHITECTURE.md), tách điều hướng khỏi khối tài khoản ở cuối sidebar. Giữ main/header và luồng session server; không đổi schema hoặc dependencies.

## Triển khai

- Shared AppShell nhận slot sidebar; skeleton dùng `ui/skeleton.tsx` có kích thước tương ứng menu và tài khoản.
- `app/session-navigation.tsx` đọc session, tạo mảng điều hướng; molecule shared render liên kết, trạng thái active và đóng Sheet sau điều hướng mobile.
- Auth sở hữu component `UserDropdown` tại `src/features/auth/components/user-dropdown.tsx`: avatar chữ cái, tên/email trong dropdown, liên kết `/account`, `/account/password`, thao tác đăng xuất qua hook dùng chung.
- Route đổi mật khẩu kiểm tra session; form React Hook Form/Zod gọi `authClient.changePassword`, yêu cầu mật khẩu hiện tại, mật khẩu mới 12–128 ký tự và xác nhận trùng. Dùng xác minh/token của Better Auth, không tạo endpoint hoặc cryptography riêng. Thu hồi các session khác khi đổi thành công.
- Điều chỉnh spacing/type trong sidebar; giữ control chính tối thiểu 44px, keyboard/focus và reduced motion.

## Kiểm chứng

Lint, typecheck, unit tests, build, E2E desktop/mobile. Bổ sung kiểm tra schema đổi mật khẩu và hành trình tài khoản: mở dropdown, điều hướng, mật khẩu hiện tại sai, đổi thành công, đăng xuất và đăng nhập bằng mật khẩu mới trên DB test riêng nếu khả dụng. Không tác động dữ liệu người dùng thật.

## Kết quả

Hoàn tất 2026-11-09. Lint, typecheck, build, 15 unit tests và 9 integration tests đạt. E2E auth + foundation chạy tuần tự trên production build nguồn hiện tại, DB test riêng: 3 desktop và 3 narrow đạt trước chỉnh spacing cuối của header mobile. Đã xem ảnh desktop/mobile và xác minh mật khẩu hiện tại sai, xác nhận không trùng, đổi thành công, mật khẩu cũ bị từ chối và đăng nhập bằng mật khẩu mới.

Lượt E2E toàn bộ ban đầu bị HTTP 429 khi nhiều bài đăng ký cùng IP chạy song song trên production; không thay cấu hình rate limit. Đã chuyển kiểm tra auth sang chạy tuần tự. Không nghiệm thu lại toàn bộ journeys nhóm/Job/submission trong lượt UI này. Sau chỉnh spacing cuối, 3 bài desktop đạt; lượt narrow cuối có 2 bài foundation đạt và auth bị chặn đăng ký do giới hạn tần suất của production. Người dùng yêu cầu dừng kiểm tra thêm trên mobile; đã dừng server kiểm thử riêng, giữ nguyên dev server của người dùng.
