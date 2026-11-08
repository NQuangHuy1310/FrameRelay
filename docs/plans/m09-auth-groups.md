# M09 — Đăng nhập, nhóm và membership

Trạng thái: Phase 3; chưa bắt đầu. Ngày lập: 2026-11-09.

## Mục tiêu và phụ thuộc

M07 đã chốt cơ chế tài khoản, tạo/join nhóm, role và quản lý membership; M08 không chặn tích hợp auth độc lập.

Đây là kế hoạch triển khai, chưa phải hành vi hiện có. Tham chiếu [kiến trúc hiện tại](../ARCHITECTURE.md), [yêu cầu MVP](../product/mvp-requirements.md), [decision log](../decisions.md) và [hướng dẫn kiểm thử](../engineering/testing.md).

## Điểm tích hợp

App điều phối session và truyền dữ liệu/children cho shell shared. Auth sở hữu bảng auth; groups sở hữu group/membership. Lead cập nhật schema paths/migrations; contract groups không xuất repository riêng tư.

Các đường dẫn feature/route mới bên dưới là vị trí dự kiến; xác nhận tên và contract trước khi viết code. Không thêm dependency, đổi lockfile hoặc cài skill mới mà chưa có phê duyệt tương ứng.

## T1 — Auth và session thật

**WHAT:** Tích hợp Better Auth email/password, Drizzle adapter, auth route và session server; bổ sung validation cấu hình khi khởi động tính năng, login/logout và seed tài khoản local thử nghiệm an toàn. Việc cài skill mới cần tuân thủ quy trình/approval hiện hành; không thêm package tự động.

**WHERE:** src/features/auth/; src/app/api/auth/; src/app/; scripts/; drizzle.config.ts; drizzle/.

**VERIFY:** Login đúng/sai, logout, session hết hạn, request trực tiếp chưa đăng nhập; không log credentials. Migrations chạy trên DB test riêng và chạy lại an toàn.

## T2 — Group và ranh giới truy cập

**WHAT:** Tạo/join/chuyển nhóm, membership nhiều role và các thao tác quản lý đúng contract M07. Tạo module quyền công khai hẹp để feature khác kiểm tra membership; revalidate tại mutation và query.

**WHERE:** src/features/groups/; src/app/; tests/integration/.

**VERIFY:** Hai người cùng nhóm dùng đúng quyền; người ngoài nhóm không đọc/ghi bằng URL/ID trực tiếp. Thay role/rời nhóm không giữ quyền cũ.

## T3 — Tích hợp shell và hồi quy

**WHAT:** Đổi shell tổng quan tĩnh thành điều hướng theo session và nhóm thật; có loading/error/empty. Ghi ranh giới auth/groups và contract quyền đã triển khai.

**WHERE:** src/shared/components/layout/; src/features/overview/; src/app/; docs/ARCHITECTURE.md; docs/engineering/backend.md.

**VERIFY:** Hai browser contexts đăng nhập riêng, refresh giữ session, logout chặn trang bảo vệ; shared không import feature.

## Điều kiện qua mốc

Có hai tài khoản local, tạo/join nhóm và kiểm tra quyền server thực. Chạy lint/typecheck/unit/build/E2E và DB integration trên DB test riêng; chưa coi auth là đầy đủ nghiệp vụ Matrix.

Trước nghiệm thu, ghi tại đây file thay đổi, checks đã chạy, kết quả và vấn đề còn lại. Chỉ đánh dấu hoàn tất khi có bằng chứng; không coi việc viết plan là hoàn thành triển khai.
