# M17 — Chỉnh sửa thông tin cá nhân

## Phạm vi và tích hợp

Theo [kiến trúc](../ARCHITECTURE.md), route `/account` giữ kiểm tra session server và chỉ truyền tên/email vào form thuộc auth. Form React Hook Form/Zod cho sửa tên hiển thị, lưu/hủy thay đổi, phản hồi pending/thành công/lỗi. Email đăng nhập chỉ đọc vì chưa có luồng xác minh đổi email; liên kết đổi mật khẩu sử dụng route hiện có.

Gọi Better Auth `updateUser`; hook server kiểm tra và chuẩn hóa tên bằng cùng schema, không nhận user ID từ form. Sau lưu refresh server để đồng bộ tên trong sidebar. Không đổi schema DB, dependencies hoặc dịch vụ email.

## Công việc và kiểm chứng

- T1: Form, hook và validation server; kiểm tra lỗi tên rỗng/quá dài, hủy nháp, lỗi server và lưu bền vững.
- T2: Integration xác minh session bắt buộc và chỉ sửa chính tài khoản; E2E kiểm tra lưu, reload và tên sidebar trên source hiện tại.
- T3: Chạy lint, typecheck, unit, build và E2E liên quan; ghi kết quả thực tế và giới hạn sau kiểm chứng.

## Kết quả

Hoàn tất 2026-11-09. Lint, typecheck, build, 15 unit tests và 9 integration tests trên DB test riêng đạt. E2E desktop trên production build source hiện tại: auth/đổi mật khẩu và 2 bài foundation đạt; bài hồ sơ đạt sau sửa vùng lỗi co giãn làm click hủy mất tác dụng. Đã kiểm tra tên rỗng, hủy nháp, giữ nháp khi mất kết nối, lưu thành công, reload giữ tên và menu tài khoản cập nhật. Đã xem ảnh desktop. Không chạy lại toàn bộ journeys nhóm/Job/submission hoặc nghiệm thu mobile trong lần này.

Email vẫn chỉ đọc vì dự án chưa có luồng xác minh đổi email. Không đổi DB schema hoặc dependencies.

## Bổ sung — Đổi mật khẩu ngay trong hồ sơ

Yêu cầu 2026-11-09: ghép form đổi mật khẩu vào `/account`, dùng hai mục đóng/mở độc lập bằng `details/summary`; hồ sơ mở mặc định, mật khẩu đóng mặc định. Giữ form đã nhập khi thu gọn. Tiêu đề chính giảm còn 24px trên màn hình nhỏ và 30px trên desktop.

Menu đổi mật khẩu dẫn tới `/account?section=password#password` để mở đúng mục; URL cũ `/account/password` chuyển hướng về đây. Route account vẫn kiểm tra session. Kiểm chứng: lint/typecheck/unit/build, E2E hồ sơ với keyboard đóng/mở và hành trình đổi mật khẩu hiện có.

Bổ sung hoàn tất 2026-11-09: lint, typecheck, 15 unit tests và build đạt; 2 E2E desktop hồ sơ/auth đạt trên production build hiện tại, gồm đóng/mở bằng bàn phím, đổi mật khẩu thành công tại account, từ chối mật khẩu cũ và đăng nhập bằng mật khẩu mới. Đã xem ảnh hai mục đóng/mở. Không thay đổi backend/DB và không chạy lại DB integration hoặc mobile cho phần ghép UI này.

## Bổ sung — Bố cục hai cột và tiêu đề gọn

Hoàn tất 2026-11-09: hai khối nằm ngang từ viewport 1024px, chia đều hai cột và căn đầu khối; màn hình nhỏ giữ một cột. Mở rộng vùng nội dung tối đa 1152px. CSS riêng của trang đặt tiêu đề chính 24px và tiêu đề khối 18px, khắc phục style `h1` toàn cục ghi đè utility. Lint, typecheck, build và E2E hồ sơ desktop đạt; đã xem ảnh bố cục ngang. Thay đổi thuần bố cục, không chạy lại unit/DB integration.
