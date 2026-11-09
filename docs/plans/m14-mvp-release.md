# M14 — Nghiệm thu và bàn giao MVP local

Trạng thái: Phase 7; chưa bắt đầu. Ngày lập: 2026-11-09.

## Mục tiêu và phụ thuộc

M07–M13 đạt từng gate; không để kiểm thử quyền/transaction chờ đến mốc này.

Đây là kế hoạch triển khai, chưa phải hành vi hiện có. Tham chiếu [kiến trúc hiện tại](../ARCHITECTURE.md), [yêu cầu MVP](../product/mvp-requirements.md), [decision log](../decisions.md) và [hướng dẫn kiểm thử](../engineering/testing.md).

## Điểm tích hợp

Mốc này kiểm chứng toàn hệ thống theo [kiến trúc](../ARCHITECTURE.md), không lặp lại setup hoặc nâng stack. Mọi thay đổi code phát sinh vẫn theo feature ownership và migration bất biến.

Các đường dẫn feature/route mới bên dưới là vị trí dự kiến; xác nhận tên và contract trước khi viết code. Không thêm dependency, đổi lockfile hoặc cài skill mới mà chưa có phê duyệt tương ứng.

## T1 — Nghiệm thu theo yêu cầu

**WHAT:** Chạy trọn workflow bằng hai tài khoản/two browser contexts trên source hiện tại và production build hiện tại. Lập bảng kết quả cho từng acceptance criterion, kiểm tra refresh, retry, conflict, tách nhóm, session hết hạn, offline/reconnect và trạng thái chưa QC/không lỗi/Fixed.

**WHERE:** tests/e2e/; tests/integration/; docs/product/mvp-requirements.md; kết quả tại plan này.

**VERIFY:** Đủ acceptance criteria đã chốt có test/bằng chứng, gồm kiểm tra lại và log; lời nhắc được hoãn khỏi nghiệm thu MVP; không dùng server cũ hoặc Docker image chưa rebuild. Các lỗi ngăn workflow hoặc rò quyền phải được xử lý trước bàn giao.

## T2 — Vận hành local và dữ liệu

**WHAT:** Kiểm tra image hiện tại, migrate one-shot, khởi động/restart giữ dữ liệu, font/icon local và runtime không Internet sau khi đã tải/build. Viết hướng dẫn backup pg_dump và restore; diễn tập restore vào DB/volume test mới, không đè DB dev.

**WHERE:** Dockerfile; compose*.yaml nếu cần sửa; scripts/ nếu cần; README.md; docs/engineering/backend.md.

**VERIFY:** Restore test tái hiện dữ liệu nghiệp vụ và truy cập được; secrets không nằm trong Git/log/browser; không xóa volume hoặc chạy restore đè dữ liệu người dùng.

## T3 — Bàn giao và chốt trạng thái

**WHAT:** Cập nhật architecture bằng hành vi có code, hướng dẫn dùng/chạy/test/backup, các giới hạn hiệu năng đã đo và known issues; ghi checks thực sự chạy rồi mới đánh dấu milestone hoàn tất với ngày.

**WHERE:** docs/ARCHITECTURE.md; docs/ROADMAP.md; docs/README.md; hướng dẫn kỹ thuật; plan này.

**VERIFY:** Chạy pnpm lint, typecheck, test, build, test:e2e và test:integration với DB riêng; ghi pass/fail/giới hạn. Không commit/push nếu chưa được yêu cầu.

## Điều kiện qua mốc

MVP chạy local bằng Docker, đủ workflow hai chiều, dữ liệu giữ sau restart và khôi phục được từ backup test. Mọi sai lệch acceptance/giới hạn phải ghi rõ; tính năng hoãn không trở thành điều kiện bắt buộc.

Trước nghiệm thu, ghi tại đây file thay đổi, checks đã chạy, kết quả và vấn đề còn lại. Chỉ đánh dấu hoàn tất khi có bằng chứng; không coi việc viết plan là hoàn thành triển khai.

## Task chi tiết trước triển khai — 2026-11-09

Thực hiện tuần tự theo phụ thuộc. Mỗi task dưới đây là một đơn vị kiểm chứng và commit local riêng sau khi hoàn tất; không push. Task UI/backend chưa kiểm chứng không được đánh dấu xong. Cập nhật bằng chứng ngay dưới bảng khi hoàn tất.

| Task | WHAT | WHERE | VERIFY | Trạng thái |
| --- | --- | --- | --- | --- |
| T1.1 | Ma trận nghiệm thu và hành trình production | `tests/e2e; tests/integration; plan` | Từng acceptance criterion có bằng chứng | Chưa bắt đầu |
| T2.1 | Docker hiện tại, migrate/restart và runtime offline | `Dockerfile; compose; README` | Source hiện tại; assets local; dữ liệu giữ sau restart | Chưa bắt đầu |
| T2.2 | Hướng dẫn backup/restore và diễn tập DB test | `scripts; docs/engineering/backend.md` | Restore DB test mới; không đè DB dev | Chưa bắt đầu |
| T3.1 | Tổng hợp checks, cập nhật tài liệu và bàn giao | `docs; README` | Lint/typecheck/test/build/E2E/integration; ghi giới hạn | Chưa bắt đầu |

## Điều chỉnh workflow dev — yêu cầu bổ sung

Task DEV1 (thực hiện độc lập, không đồng nghĩa hoàn tất M14): **WHAT** cho `pnpm dev` tự bật/chờ DB Docker local rồi chạy Next.js trên host; `pnpm dev:setup` áp dụng migrations khi khởi tạo/cập nhật schema; tách Next thuần cho kiểm thử; **WHERE** `package.json`, Playwright/prototype harness và hướng dẫn; **VERIFY** startup thật, chạy lại với DB đang healthy, dừng Ctrl+C, lint/typecheck/unit/build/E2E phù hợp. Không thêm dependency hoặc đổi lockfile/push.

Theo phản hồi của người dùng, workflow cuối dùng script ngắn, giữ nguyên `.env`, không tự dừng app Docker, không migrate mỗi lần dev và không có wrapper quản lý tiến trình. Cổng 3000 chỉ định rõ để báo lỗi nếu bị chiếm, tránh tự đổi cổng làm lệch URL auth.

### Kết quả DEV1 — hoàn tất 2026-11-09

- Thay đổi `package.json`, `playwright.config.ts`, `scripts/matrix-prototype.mts`, `.env.example` và tài liệu vận hành. Không thêm file wrapper, dependency hoặc thay lockfile.
- Chạy thật `pnpm dev` với DB đang healthy và sau `pnpm db:stop`: Compose chờ DB healthy rồi Next.js host sẵn sàng; `/`, `/login`, `/api/auth/get-session` trả HTTP 200 trong smoke. Ctrl+C dừng Next, cổng 3000 được giải phóng và DB vẫn chạy.
- `pnpm dev:setup` chạy thành công bằng cấu hình `.env` hiện có. Sau stop/start DB, migration journal vẫn đủ 8 bản ghi; không xóa volume.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (13 tests), `pnpm build` đạt. E2E foundation desktop/narrow đạt 2 tests; prototype keyboard desktop/narrow đạt 2 tests bằng `dev:next`, adapter thử được gỡ sau chạy. Liên kết file Markdown và `git diff --check` đạt. Không chạy lại domain DB integration vì không thay SQL/schema/query nghiệp vụ.
- Next.js smoke đã dừng sau kiểm tra, PostgreSQL dev còn healthy. Đây là nghiệm thu workflow dev, chưa phải nghiệm thu M14 toàn bộ MVP/Docker/backup/restore.
