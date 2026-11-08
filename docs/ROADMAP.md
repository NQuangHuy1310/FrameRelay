# Lộ trình FrameRelay

## Phase 1 — Nền tảng và tổ chức code

Mục tiêu: nền tảng chạy local, code có ranh giới rõ trước khi phát triển nghiệp vụ. Thứ tự: setup → feature-based → các tính năng MVP.

- [x] **M01–M04 — Development setup (Hoàn tất 2026-11-09):**

  > Hoàn tất repository, agent workflow, skills cần thiết, Next.js và Docker/PostgreSQL foundation. Bằng chứng tại [setup report](archive/setup/setup-report.md); kế hoạch lịch sử tại [setup plan](archive/setup/Development-Setup-Plan.md).

  - **Kết quả**: foundation local đã được nghiệm thu; chưa triển khai auth hoặc nghiệp vụ MVP.

- [x] **M05 — Cấu trúc feature-based và hướng dẫn agent (Hoàn tất 2026-11-09):**

  > **Mục tiêu**: gom code theo tính năng, giữ shared infrastructure và route adapters nhỏ.
  >
  > **Reference plan**: [m05-feature-based-structure.md](plans/m05-feature-based-structure.md).

  - [x] **T1 — Source và tooling:** chuyển overview vào feature, code dùng chung vào shared; cập nhật imports, shadcn aliases và Drizzle schema path. Xác minh bằng lint, typecheck và build.
  - [x] **T2 — Tài liệu và agents:** cập nhật AGENTS.md, architecture, roadmap và các tài liệu đang mô tả đường dẫn cũ. Xác minh links và đối chiếu module map với source.
  - [x] **T3 — Hồi quy:** chạy unit tests và browser smoke trên source sau refactor. Giữ nguyên giao diện, routes và schema.

  - **Kết quả**: cấu trúc feature-based và quy tắc để các agents mở rộng nhất quán.

- [x] **M06 — Tổ chức hệ thống tài liệu (Hoàn tất 2026-11-09):**

  > **Kế hoạch**: [m06-documentation-structure.md](plans/m06-documentation-structure.md).

  - [x] **T1 — Phân loại:** **WHAT** gom tài liệu theo mục đích, cập nhật liên kết; **WHERE** `docs/product/`, `docs/engineering/`, `docs/agents/`, `docs/archive/setup/`; **VERIFY** kiểm tra liên kết nội bộ và đường dẫn cũ ngoài hồ sơ lịch sử.
  - [x] **T2 — Quy tắc và điều hướng:** **WHAT** thêm chỉ mục, nguồn chịu trách nhiệm và quy trình bảo trì; **WHERE** `docs/README.md`, README root, AGENTS.md và tài liệu tham chiếu; **VERIFY** độ phủ chỉ mục, chiều liên kết architecture và `git diff --check`.

  - **Kết quả**: tài liệu có điểm bắt đầu và quy tắc bảo trì thống nhất; liên kết nội bộ, anchor và độ phủ chỉ mục đã kiểm chứng. Không thay đổi source ứng dụng.

## Phase 2 — MVP

Mục tiêu: prototype Matrix và luồng Annotation–QC. Chốt [quyết định còn mở](decisions.md) trước từng phần nghiệp vụ phụ thuộc; viết milestone plan riêng trước khi triển khai.

Chưa bắt đầu: auth/session, groups/projects, Matrix, submissions, Inbox/notifications và SSE. Thứ tự chi tiết chưa được chốt thành milestones thực thi. Chưa đưa dashboard thống kê, annotation editor hoặc transport WebSocket vào phạm vi hiện tại.
