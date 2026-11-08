# Backend foundation

Drizzle/pg chỉ import qua `src/server/db`, có `server-only`; cấu hình server validate bằng Zod trước khi mở pool. CLI migrations dùng script riêng để không đưa server imports vào client. Pool khởi tạo lazy, giới hạn 10 connections/process. Validation cũng chạy lazy ở lần gọi getDatabase() đầu tiên; app shell tĩnh và healthcheck HTTP chưa xác nhận kết nối DB hoặc tính hợp lệ cấu hình auth. Compose chỉ chặn biến secret trống. Khi tích hợp auth/session phải bổ sung startup validation cho các cấu hình bắt buộc của tính năng đó.

Hiện chỉ có bảng kiểm chứng hạ tầng. Better Auth được cài nhưng chưa tích hợp đăng nhập/session/seed vì setup không bao gồm flow MVP. Trước nhiệm vụ auth, cài skill Better Auth đã chọn, chốt schema/migrations và test session cùng nhau.

Mọi truy vấn nghiệp vụ phải kiểm tra session và membership ở server, ghi liên quan nhiều bảng trong transaction, revision update có điều kiện và idempotency key ở layer service/database. Không suy ra quyền từ UI.
