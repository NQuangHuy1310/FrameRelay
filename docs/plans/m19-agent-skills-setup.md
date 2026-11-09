# M19 — Bổ sung cấu hình sub-agent và skills

Trạng thái: T1 hoàn tất 2026-11-09; T2 chờ truy cập GitHub qua gateway mạng.

## Bối cảnh và phạm vi

[Kiến trúc](../ARCHITECTURE.md) đã có auth/session và PostgreSQL nghiệp vụ nhưng [registry](../agents/skills.md) vẫn hoãn hai skills tương ứng. Quy trình agents có mô tả vai trò nhưng chưa có cấu hình project-local. Giữ các thay đổi ứng dụng có sẵn trong workspace.

## Cách thực hiện

1. Tạo ba custom agents Codex trong `.codex/agents/`: Frontend/Matrix, Backend/Data và QA/Reviewer. Lead là phiên chính. Kế thừa model và quyền; không đặt số agents cố định.
2. Cài `better-auth-best-practices` và `supabase-postgres-best-practices` từ nguồn chính thức vào `.agents/skills/`, ghi nguồn/revision và kiểm tra nội dung. Giữ hai skills đã cài.
3. Cập nhật workflow, registry, chỉ mục và roadmap; giữ kế hoạch setup cũ làm lịch sử.

## Điểm tích hợp

Agents đọc AGENTS.md, task template và tài liệu kỹ thuật theo vai trò. File scope và tiêu chí nghiệm thu được giao mỗi task; một file chỉ có một writer. Skills không thay thế TanStack Query, PostgreSQL local, Drizzle migrations hoặc HTTP + SSE + LISTEN/NOTIFY.

Cấu hình theo [OpenAI Docs về custom agents](https://learn.chatgpt.com/docs/agent-configuration/subagents). Runtime không hỗ trợ custom role thì Lead đọc TOML và truyền instructions cho native sub-agent.

## Kiểm chứng

- Parse TOML và kiểm tra đủ tên, mô tả, instructions.
- Kiểm tra frontmatter, references và nguồn của skills.
- Gọi native sub-agent với cấu hình QA để smoke review chỉ đọc; nhận bàn giao.
- Kiểm tra liên kết tài liệu và whitespace trong phạm vi thay đổi.
- Không đổi source ứng dụng hoặc dependency JavaScript; không cần build/E2E hay database integration.

## Kết quả

- T1: ba TOML parse thành công bằng Python 3.12 `tomllib`; đủ trường bắt buộc, tên khớp filename và không override model/quyền.
- Native sub-agent `agent_setup_smoke` đã đọc cấu hình QA, review ba roles và bàn giao. Đã tiếp nhận góp ý về fallback khi thiếu skill và lý do hoãn cũ trong registry.
- T2: helper `skill-installer` cho cả hai nguồn thất bại do xác minh chứng chỉ HTTPS. Chẩn đoán riêng kết nối nhận `VG-AuthenticationRequired`; không thay đổi trust/cấu hình TLS của máy. Chưa lấy được revision hoặc cài archive. Cần người dùng xác thực gateway hoặc cung cấp kết nối GitHub khả dụng để tiếp tục.
- Không thay source ứng dụng, manifest hoặc lockfile; không chạy lint/typecheck/unit/build/E2E/database integration vì thay đổi chỉ gồm cấu hình agent và tài liệu.
- Giới hạn: native smoke truyền instructions trực tiếp; chưa kiểm chứng tự động phát hiện custom roles trong client mới.

- Kiểm tra cuối: liên kết file nội bộ của 5 tài liệu liên quan hợp lệ; `git diff --check` đạt cho các tài liệu tracked đã sửa.
