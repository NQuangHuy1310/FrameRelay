# M20 — Chuẩn hóa header và bố cục trang nghiệp vụ

Hoàn tất 2026-11-09.

## Phạm vi và tích hợp

Theo [kiến trúc](../ARCHITECTURE.md), giữ AppShell sở hữu điều hướng, main và vùng cuộn. Tạo PageHeader trung lập domain trong shared/molecules và PageLayout nhận header/children trong shared/templates. Chuyển Groups, Group, Job, Submission, Inbox, Notifications và Account sang cấu trúc chung; giữ overview và đăng nhập theo bố cục riêng. Không đổi routes, query, quyền, dependencies hoặc DB.

## Triển khai

- T1: Header có title, description và slots navigation/metadata/actions; tiêu đề nghiệp vụ 24px, không dùng nhãn kỹ thuật viết hoa. PageLayout sở hữu khoảng cách header/nội dung, không tạo main lồng nhau.
- T2: Feature giữ dữ liệu và query; chuyển header Inbox/Notifications ra khỏi panel. Account giữ giới hạn chiều rộng, bố cục hai cột và mục đóng/mở. Loading dùng cùng template và kích thước tiêu đề.
- T3: Cập nhật design system, architecture và chỉ mục. Kiểm tra lint, typecheck, unit, build và E2E nguồn hiện tại; xem bố cục desktop/mobile, tiêu đề dài và loading. Không chạy DB integration vì không đổi backend.

## Kiểm chứng

Đã kiểm chứng 2026-11-09:

- Lint, typecheck và 15 unit tests đạt. Production build cuối đạt.
- 4 E2E foundation desktop/narrow đạt. 10 hành trình auth, groups, jobs, profile và submissions đạt khi chạy từng file trên từng project với production server mới mỗi lần, DB test riêng. Lệnh mỗi lượt: `AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test PLAYWRIGHT_BASE_URL=http://127.0.0.1:3111 pnpm test:e2e --workers=1 --project=desktop|narrow tests/e2e/<file>.spec.ts`.
- E2E dev mặc định ban đầu không khởi động được vì workspace đã có Next dev cổng 3000; giữ server đó. Lượt production chạy song song gặp giới hạn đăng ký Better Auth (3 yêu cầu/10 giây). Chạy cách ly giải quyết giới hạn kiểm thử, không sửa chính sách auth. 6 bài Matrix prototype skip có chủ đích trong lượt đầy đủ.
- QA browser trên production: Groups, Inbox, Notifications và Account tại 1440/390px có một main và một h1 được accessibility tree hiển thị, tiêu đề 24px, không tràn ngang hoặc pageerror. Tên nhóm gần 100 ký tự có chuỗi dài liền nhau xuống dòng trên mobile; zoom CSS 200% không làm tràn trang. Đã xem ảnh Groups desktop và Group mobile tên dài.
- Không đổi backend/schema/dependencies và không chạy DB integration. Các server production kiểm thử được dừng sau kiểm tra; không dừng server dev có sẵn.
