# Báo cáo Development Setup

> Hồ sơ nghiệm thu lịch sử: kết quả kiểm tra và trạng thái dịch vụ bên dưới được ghi nhận tại thời điểm setup, không xác nhận dịch vụ đang chạy ở phiên hiện tại. Vị trí tài liệu mới nằm trong [chỉ mục](../../README.md); hiện trạng hệ thống được mô tả tại [kiến trúc](../../ARCHITECTURE.md).

Ngày thực hiện: 09/11/2026. Phạm vi: nền tảng local theo Development-Setup-Plan.md, chưa triển khai toàn bộ MVP.

## Kết quả các mốc

| Mốc | Kết quả | Bằng chứng |
| --- | --- | --- |
| M1 Repository | Hoàn tất | Git baseline `705263d`; AGENTS.md, decision log, task template và tài liệu được tổ chức lại |
| M2 Agents + skills | Hoàn tất | Native agent `setup_review` đã đọc ngữ cảnh, tạo hai tài liệu agents và trả kết quả; UI skill áp dụng, React skill cài project-local tại revision được ghi trong skills.md |
| M3 Next.js | Hoàn tất | App shell tiếng Việt, shadcn Base UI, local font/icon, Query provider, server boundary; lint/types/unit/build/browser smoke qua |
| M4 Docker/local | Hoàn tất | Production image non-root chạy healthy; migration exited(0) trước app; named volume giữ bản ghi qua down/up; DB integration và kiểm chứng offline qua |

## Toolchain thực tế

Node 24.21.0, pnpm 12.4.1, Next.js 16.4.5, React/React DOM 19.3.0, Tailwind 4.3.5, TypeScript 5.9.3, PostgreSQL 17.6-alpine. Danh sách exact dependencies tại package.json và pnpm-lock.yaml. shadcn CLI 4.23.0 sinh cấu hình base-nova và Button; các package theo stack đã cài, chỉ tích hợp khi có tính năng cần dùng.

## Kiểm tra đã chạy

- `pnpm lint`: không lỗi/cảnh báo lint.
- `pnpm typecheck`: qua.
- `pnpm test`: 2 test cases về cấu hình server, qua.
- `pnpm build`: production compile, type checks và static generation qua. Docker build cũng chạy production build từ dependencies Linux riêng.
- `pnpm test:e2e`: desktop và viewport hẹp qua; production được chạy riêng bằng `PLAYWRIGHT_BASE_URL`.
- Playwright kiểm tra keyboard skip link, điều hướng anchor, không overflow, zoom 200% bằng CSS zoom, reduced motion, không pageerror/console error hoặc request ra CDN. Đã xem ảnh desktop 1440px và mobile 375px; nhãn tiếng Việt đọc được, layout không chồng lấp.
- `pnpm peers check`: không xung đột peer dependency.
- PostgreSQL integration thật: 1 test qua, chạy migration hai lần, ghi/đọc dữ liệu, bắt unique violation `23505`, cleanup sau test. Dùng DB test riêng ở port 5433, không dùng DB dev.
- Production Compose: `app` và `db` healthy, `migrate` exited(0); chỉ publish app trên localhost.
- Persistence: chèn `setup-persistence-proof`, chạy `docker compose down`, tạo lại container giữ volume; truy vấn xác nhận bản ghi vẫn còn, kể cả sau lần khởi động tiếp theo.
- Offline: chạy Compose với `compose.offline.yaml` và `--no-build --pull never`; network inspect trả internal=true; request HTTPS ra Internet trong app bị chặn; HTTP nội bộ tải được app shell và 11 assets local. Migration vẫn hoàn tất. Sau đó khôi phục mạng Compose mặc định để truy cập bằng browser.
- `.env` local có secret ngẫu nhiên, quyền file 0600, bị Git/Docker build bỏ qua; `.env.example` không có secret thật.

Browser test từng phát hiện Button primitive làm anchor mang role button. Đã sửa thành anchor semantic dùng buttonVariants, chạy lại smoke thành công. Unit runner được tách khỏi integration runner để unit không vô tình đụng database.

## Sắp xếp tài liệu và thiết kế

- `Development-Setup-Plan.md`, `MVP-Requirements.md`, `Technology-Stack.md` chuyển từ root vào `docs/`, giữ tên file và liên kết tương đối giữa ba tài liệu.
- Mẫu Stitch chuyển vào `design/send-to-qc`, `design/project-workspace`, `design/qc-matrix`, `design/workspace-guidelines`. Nội dung HTML/PNG/DESIGN.md không sửa. Bảng tên cũ → mới tại design/README.md.
- Tài liệu phát sinh về agents, design system, backend, realtime, testing và skills nằm trong docs/; root giữ README.md và AGENTS.md theo convention.

## Giới hạn và bước kế tiếp

Validator cấu hình server hiện chạy lazy khi gọi database; healthcheck chỉ xác nhận HTTP shell, không chứng minh auth/session đã sẵn sàng. Đây là giới hạn có chủ đích của foundation; bổ sung fail-fast khi tích hợp auth.

Chưa có đăng nhập, seed tài khoản, nhóm/project thật, QC Matrix, submission hay SSE endpoint. Better Auth và Postgres skills vẫn hoãn đúng mốc: chưa tích hợp auth/session hoặc thiết kế schema nghiệp vụ; registry phản ánh 2 skills thực sự đã cài trong bộ mục tiêu 4.

Trước sprint tính năng, chốt các quyết định trong decisions.md; ưu tiên Matrix prototype với dữ liệu gần thực tế, sau đó luồng Send to QC → feedback/Fixed. README có hướng dẫn startup, migration, test DB, backup/restore và offline. Database test tạm đã được dừng sau nghiệm thu; app production vẫn chạy tại http://localhost:3000.
