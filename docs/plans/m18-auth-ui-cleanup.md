# M18 — Đồng bộ và tinh gọn UI auth

## Phạm vi

Rà soát `src/features/auth` theo [kiến trúc](../ARCHITECTURE.md). Giữ bố cục account hai cột, mục đóng/mở, email chỉ đọc và các API/session/DB hiện có. Không thay dependencies hoặc chính sách xác thực.

## Triển khai

- Gom cấu trúc input/label/hint/lỗi, feedback và khối đóng/mở đang lặp trong các form auth thành các component nhỏ thuộc feature.
- Thống nhất spacing, kích thước nút, kiểu feedback và heading cho đăng nhập/đăng ký/hồ sơ/mật khẩu; dùng Tailwind trong các component bọc nhận children, không thêm CSS Module hoặc stylesheet riêng và không thay style form các feature khác.
- Tách hook đăng nhập/đăng ký khỏi JSX, tái sử dụng login schema hiện có thay vì khai báo lại kiểm tra mật khẩu.
- Gỡ `LogoutButton` sau xác minh không có nơi import; giữ menu đăng xuất và hook đang dùng. Giữ URL đổi mật khẩu cũ làm redirect để bảo toàn liên kết.

## Kiểm chứng

Lint, typecheck, unit tests, build; E2E auth và profile desktop trên build source hiện tại, DB test riêng. Kiểm tra lỗi trường, giữ nháp khi lỗi kết nối, lưu/hủy, đóng/mở bằng bàn phím, đăng nhập/đăng xuất và đổi mật khẩu. Không đổi backend hoặc DB nên không cần chạy lại integration DB cho refactor UI. Kiểm tra ảnh cuối và diff để giữ nguyên các chỉnh sửa có sẵn ngoài phạm vi.

## Kết quả

Hoàn tất 2026-11-09. Các wrapper `AccountSection`, `AuthFormLayout` và `AuthFormActions` nhận children và dùng Tailwind trực tiếp; `AuthField` và `AuthFeedback` gom markup lặp. Hook đăng nhập/đăng ký tách khỏi UI và dùng login schema hiện có. Gỡ `LogoutButton` không có nơi import và CSS auth cũ không còn dùng. Không có CSS Module/stylesheet auth riêng trong kết quả cuối.

Trong lần thử CSS Module, pipeline CSS hiện tại xuất selector không khớp class được component sử dụng, làm mất bố cục. Đã gỡ cách triển khai đó và bổ sung kiểm tra browser: hai khối cùng hàng trên desktop, heading 24px và summary có layout flex. Đã xem ảnh thực tế khi cả hai mục mở sau sửa.

Lint, typecheck, 15 unit tests và build đạt. 4 E2E desktop auth/profile/foundation trên production build source hiện tại đạt: đăng ký/đăng nhập/đăng xuất, đổi mật khẩu, lưu/hủy hồ sơ, lỗi kết nối và keyboard đóng/mở. Không chạy lại toàn bộ journeys nhóm/Job/submission, DB integration hoặc nghiệm thu mobile cho refactor UI này.

## Bổ sung — Gộp module nhỏ và placeholder

Theo yêu cầu tiếp theo, rà soát nơi sử dụng toàn bộ component auth: không còn export component không có nơi sử dụng. Gộp `AuthFeedback` và `AuthFormActions` vào `auth-form-layout.tsx`; chuyển `AuthFields` thành component nội bộ của `auth-form.tsx`. Xóa ba file tách nhỏ tương ứng, giữ các wrapper nhận children và Tailwind. Bổ sung placeholder cho toàn bộ input tên/email/mật khẩu trong đăng nhập, đăng ký, hồ sơ và đổi mật khẩu; giữ label, autocomplete và validation.

Bổ sung hoàn tất 2026-11-09: lint, typecheck, build và 2 E2E desktop auth/profile trên build cuối đạt. Đã xem ảnh placeholder trong form mật khẩu và bố cục hai cột. Không chạy thêm unit/DB integration cho thay đổi gộp module và placeholder này.

Điều chỉnh spacing 2026-11-09 theo ảnh phản hồi: padding hai khối account giảm từ 28px xuống 16px bằng Tailwind; khoảng cách giữa các nhóm input mật khẩu giảm từ 16px xuống 4px, giữ vùng lỗi ổn định. Lint, typecheck, build và E2E hồ sơ desktop đạt; đã xem ảnh hai form sau chỉnh.
