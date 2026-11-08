# Nền tảng backend

Phạm vi: hạ tầng backend hiện có và quy tắc áp dụng khi triển khai nghiệp vụ. Đối chiếu hiện trạng tại [kiến trúc](../ARCHITECTURE.md); các yêu cầu về session, membership, revision và idempotency bên dưới chưa phải tính năng đang hoạt động.

Drizzle/pg chỉ import qua [src/shared/server/db](../../src/shared/server/db/index.ts), có `server-only`; cấu hình server validate bằng Zod trước khi mở pool. CLI migrations dùng script riêng để không đưa server imports vào client. Pool khởi tạo lazy, giới hạn 10 connections/process. Validation cũng chạy lazy ở lần gọi getDatabase() đầu tiên; app shell tĩnh và healthcheck HTTP chưa xác nhận kết nối DB hoặc tính hợp lệ cấu hình auth. Compose chỉ chặn biến secret trống. Khi tích hợp auth/session phải bổ sung startup validation cho các cấu hình bắt buộc của tính năng đó.

Hiện chỉ có bảng kiểm chứng hạ tầng. Better Auth được cài nhưng chưa tích hợp đăng nhập/session/seed vì setup không bao gồm flow MVP. Trước nhiệm vụ auth, cài skill Better Auth đã chọn, chốt schema/migrations và test session cùng nhau.

Mọi truy vấn nghiệp vụ phải kiểm tra session và membership ở server, ghi liên quan nhiều bảng trong transaction, revision update có điều kiện và idempotency key ở layer service/database. Không suy ra quyền từ UI.

## Tổ chức theo feature

Đọc [ARCHITECTURE.md](../ARCHITECTURE.md) trước khi thay đổi ranh giới module. Pool/client và env là hạ tầng shared; schema, repositories, services và validation nghiệp vụ nằm trong feature sở hữu chúng. Không tạo lại thư mục server/services toàn cục.

Better Auth và Drizzle adapter đã cài nhưng chưa có auth route, seed hoặc session implementation. Khi triển khai, feature auth sở hữu server config và schema; routes chỉ làm entry point. Không tạo login giả hoặc mặc định người dùng đã xác thực.

## Auth server — 2026-11-09

Phần mô tả chưa tích hợp auth phía trên là baseline foundation, được thay bởi [auth server trong architecture](../ARCHITECTURE.md#auth-server). Better Auth hiện có schema, route và session; form, seed và nhóm được triển khai riêng. Cấu hình bắt buộc được validate tại startup Node bằng instrumentation; không cần kết nối DB để build trang tĩnh. Chỉ dùng dependencies đã cài; chưa cài thêm skill Better Auth.

Integration auth dùng `tsx --conditions=react-server` để giữ server-only guard hoạt động đúng điều kiện Node test; không đưa runtime DB vào unit tests/browser.

## Tạo tài khoản local

Người dùng có thể đăng ký tại `/login`; mật khẩu 12–128 ký tự. Không có xác minh email/reset qua email trong MVP local. `/account` kiểm tra session server và chuyển tới `/login` nếu vô danh; logout gọi Better Auth rồi xóa Query cache phía client.

Có thể tạo ít nhất hai tài khoản qua `pnpm db:seed-accounts` sau migration. Cấp `SEED_ACCOUNTS_JSON` qua môi trường với mảng các object `{name,email,password}`; lấy giá trị từ nguồn local an toàn, không ghi vào Git hoặc lệnh shell được lưu lịch sử. Script dùng DB/auth env đã validate và API hash mật khẩu của Better Auth; tài khoản có email đã tồn tại được giữ nguyên, không reset mật khẩu. Script chỉ in trạng thái chung. Tạo tài khoản không tự cấp role hoặc membership.
