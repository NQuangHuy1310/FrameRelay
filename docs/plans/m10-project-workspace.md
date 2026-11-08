# M10 — Job workspace, phân công và Track

Trạng thái: Phase 4; hoàn tất 2026-11-09. Ngày lập: 2026-11-09; cập nhật theo làm rõ nghiệp vụ cùng ngày.

## Mục tiêu và phụ thuộc

Sau M09; Người tạo nhóm có quyền tạo Job/gán cặp; Quy tắc đổi cặp, bounds Job và membership đã được bổ sung tại decision log ngày 2026-11-09. Phạm vi hiện tại là Group → Job → Track, mỗi Job có một Annotator và một QC; không xây tầng Project.

Đây là kế hoạch, chưa có code nghiệp vụ. Đối chiếu [kiến trúc](../ARCHITECTURE.md), [yêu cầu MVP](../product/mvp-requirements.md), [quyết định](../decisions.md) và [kiểm thử](../engineering/testing.md).

## Điểm tích hợp

Groups công khai contract membership; jobs sở hữu Job, cặp được gán và Track. Các feature khác dùng contract public hoặc app/server orchestration, không import repository riêng tư. Schema CLI thuần; lead cập nhật explicit schema paths, schema runtime và thứ tự migrations khi cần.

Các đường dẫn feature mới là dự kiến; không thêm dependency hoặc thay lockfile khi chưa được phê duyệt.

## T1 — Job và phân công

**WHAT:** Tạo/danh sách/chi tiết Job trực tiếp trong Group, gán một Annotator và một QC theo quyền đã chốt. Xử lý đổi người/rời nhóm theo contract M07, không tự bỏ lịch sử hoặc chuyển assignment.

**WHERE:** src/features/jobs/; src/features/groups/ qua contract hẹp; src/app/; drizzle/.

**VERIFY:** Mỗi Job có đúng cặp hợp lệ; người ngoài nhóm không đọc/ghi được. Hai Job có hai cặp khác nhau không nhận lẫn nhiệm vụ.

## T2 — Track, frame và dữ liệu lỗi

**WHAT:** Khai báo Track trong Job, nhập phạm vi frame thực tế; giá trị bắt đầu mặc định 0 có thể sửa, không buộc mọi Track xuất hiện từ đầu. Lưu bộ mã lỗi khởi đầu thành dữ liệu sau xác nhận, không hard-code logic theo Z/T/P.

**WHERE:** src/features/jobs/; schemas và unit tests theo feature; drizzle/; seed dữ liệu thử nghiệm.

**VERIFY:** Track bắt đầu sau 0 vẫn hợp lệ, uniqueness theo Job, frame/range theo quy ước đã chốt. Không trộn Track giữa Job; dữ liệu giữ sau refresh.

## T3 — Workspace và contract tích hợp

**WHAT:** Nối group → Job, hiển thị cặp được gán và Track thật; công khai contract phạm vi cho submissions/Matrix. Không triển khai lời nhắc hoặc schema/UI defaults/override vì đã thống nhất hoãn.

**WHERE:** src/app/; src/features/jobs/; contract membership từ src/features/groups/; docs/ARCHITECTURE.md.

**VERIFY:** Điều hướng đúng Job; loading/error/empty thực; không có số liệu giả. Người tạo nhóm gán được cặp hợp lệ; lời nhắc không nằm trong mốc này.

## Điều kiện qua mốc

Tạo Group → nhiều Job → cặp Annotator–QC và Track, kiểm tra quyền/phân công thật. Chạy lint/typecheck/unit/build/E2E và DB integration trên DB test riêng. Ghi file thay đổi, checks/kết quả/giới hạn trước khi đánh dấu hoàn tất.

## Task chi tiết trước triển khai — 2026-11-09

Thực hiện tuần tự theo phụ thuộc. Mỗi task dưới đây là một đơn vị kiểm chứng và commit local riêng sau khi hoàn tất; không push. Task UI/backend chưa kiểm chứng không được đánh dấu xong. Cập nhật bằng chứng ngay dưới bảng khi hoàn tất.

| Task | WHAT | WHERE | VERIFY | Trạng thái |
| --- | --- | --- | --- | --- |
| T1.1 | Schema Job và service tạo/gán cặp | `features/jobs/server; drizzle` | Bounds, FK, hai người khác nhau và quyền owner | Hoàn tất 2026-11-09 |
| T1.2 | Danh sách/chi tiết Job được phép xem | `features/jobs; app/groups` | Owner thấy tất cả; chỉ cặp được gán thấy Job; outsider bị chặn | Hoàn tất 2026-11-09 |
| T2.1 | Track với ranges rời nhau và chuẩn hóa | `features/jobs; drizzle` | Gộp overlap/liền nhau; bounds và uniqueness theo Job | Hoàn tất 2026-11-09 |
| T2.2 | Danh mục mã lỗi dữ liệu khởi đầu | `features/jobs; drizzle` | Seed idempotent, không logic hard-code mã | Hoàn tất 2026-11-09 |
| T3.1 | Workspace, form Track và contract phạm vi công khai | `features/jobs; app; docs/ARCHITECTURE.md` | Refresh dữ liệu, điều hướng, checks và integration/E2E | Hoàn tất 2026-11-09 |

### Bằng chứng T1.1 — 2026-11-09

- Schema/service jobs, schema contract FK groups và `reserveAssignments` dùng cùng transaction/khóa group; migration `0003`. Check DB cho bounds, cặp khác nhau và composite FK theo group/membership.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (10 tests), `pnpm build` đạt. DB integration đạt 6 tests, gồm owner/role, rollback assignment flag nếu insert Job lỗi, chặn thay role sau tạo Job, DB bounds/pair/FK. Chưa có Job UI/API đọc; không nghiệm thu workspace tại task này.

### Bằng chứng T1.2 — 2026-11-09

- Access/read services Job và API `/api/groups/[groupId]/jobs`, `/api/jobs/[jobId]`. Contract tên/người được gán từ groups kiểm tra membership; jobs không import repository groups.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (10 tests), `pnpm build` đạt; integration 6 tests đạt, mở rộng Job test với hai QC/cặp khác nhau: owner thấy cả hai, mỗi QC chỉ thấy Job của mình và không mở được Job còn lại bằng ID.
- UI workspace/điều hướng thuộc T3.1; E2E Job chưa chạy vì chưa có UI Job.

### Bằng chứng T2.1 — 2026-11-09

- Bảng Track/ranges và migration `0004`; range utilities, schema, service và API `/api/jobs/[jobId]/tracks`. Annotator được gán khai báo Track; query có cursor UUID, tối đa 50 Track/lần, không giới hạn tổng Track của Job từ UI.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (11 tests), `pnpm build` đạt. Integration 6 tests đạt, mở rộng kiểm tra Track bắt đầu frame 20, gộp ranges liền nhau, giữ gap, bounds Job, Track ID trùng theo Job, cùng ID khác Job, phân trang, quyền QC/Job khác và constraint DB.
- Không có sửa/xóa Track hoặc thay bounds Job đã tạo; UI Track thuộc T3.1.

### Bằng chứng T2.2 — 2026-11-09

- Groups sở hữu `group_error_codes`, bộ dữ liệu ban đầu, service đọc catalog và API nhóm; migration `0005` thêm bảng và seed nhóm đã có bằng INSERT/ON CONFLICT. Tạo nhóm mới seed cùng transaction với nhóm/membership. Không có UI tùy biến danh mục hoặc logic theo riêng mã Z/T/P.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (11 tests), `pnpm build` và 6 integration tests đạt. Group test kiểm tra đúng 11 bản ghi và outsider không đọc được; migrations chạy lại an toàn.

### Bằng chứng T3.1 và nghiệm thu M10 — 2026-11-09

- UI Job/Track/catalog trong `src/features/jobs/components/`, query hooks/response schemas; app ghép groups/jobs tại workspace, route `/jobs/[jobId]` và scope contract cho workflow trong cùng transaction. Không có import jobs từ groups hoặc shared.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (11 tests), `pnpm build` và 6 integration tests đạt. Scope contract có test từ chối Track của Job khác.
- Auth E2E với DB riêng đạt 8 tests desktop/narrow; 6 prototype tests skip đúng cấu hình. Hành trình Job tạo nhóm → role → cặp → Job 0–99 → Track ba ranges → chuẩn hóa 20–40 + 50–55 → refresh → QC xem cùng dữ liệu; API ghi Track bằng QC trả 403; assignment khóa hai membership.
- Đã xem ảnh narrow workspace; kiểm tra zoom 200% không tràn ngang. Ảnh/test output không đưa Git. Chưa có submission, Matrix DB, feedback hoặc SSE. Không đổi dependency/lockfile, migrate DB dev hoặc push.
