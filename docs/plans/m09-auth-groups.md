# M09 — Đăng nhập, nhóm và membership

Trạng thái: Phase 3; hoàn tất 2026-11-09. Ngày lập: 2026-11-09.

## Mục tiêu và phụ thuộc

Các quyết định tài khoản/membership đã được người dùng bổ sung ngày 2026-11-09; xem decision log. M08 không chặn tích hợp auth độc lập.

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

## Task chi tiết trước triển khai — 2026-11-09

Thực hiện tuần tự theo phụ thuộc. Mỗi task dưới đây là một đơn vị kiểm chứng và commit local riêng sau khi hoàn tất; không push. Task UI/backend chưa kiểm chứng không được đánh dấu xong. Cập nhật bằng chứng ngay dưới bảng khi hoàn tất.

| Task | WHAT | WHERE | VERIFY | Trạng thái |
| --- | --- | --- | --- | --- |
| T1.1 | Schema auth, factory Better Auth, route/session và startup validation | `features/auth/server; app/api/auth; instrumentation; drizzle` | Migration lặp lại; login sai/đúng; logout, hết hạn và request vô danh | Hoàn tất 2026-11-09 |
| T1.2 | Form đăng ký/đăng nhập, logout và seed local có mật khẩu qua env | `features/auth/components; app/login; scripts` | Hai tài khoản/session độc lập, không lộ credentials | Hoàn tất 2026-11-09 |
| T2.1 | Schema nhóm/membership, tạo nhóm và contract quyền server | `features/groups/server; drizzle` | Owner/member/outsider; uniqueness; rollback | Hoàn tất 2026-11-09 |
| T2.2 | Thêm thành viên bằng email, role kép, quản lý membership an toàn | `features/groups; app/groups` | Chỉ owner quản lý; kiểm tra lại quyền; chặn thay đổi khi có Job | Hoàn tất 2026-11-09 |
| T3.1 | Shell, danh sách/chuyển nhóm và hành trình hai người | `app; overview; shared/components/layout; tests/e2e` | Refresh, logout, URL trực tiếp; lint/typecheck/unit/build/E2E/integration | Hoàn tất 2026-11-09 |

### Bằng chứng T1.1 — 2026-11-09

- Thêm `src/features/auth/server/{schema,create-auth,auth,session}.ts`, auth Route Handler, `src/instrumentation.ts`, migration `0001` và integration auth; cập nhật Drizzle paths, script integration và Playwright server riêng 3109, không tái dùng server.
- `pnpm typecheck`, `pnpm lint`, `pnpm test` (7 tests), `pnpm build` đạt. `pnpm test:e2e` trên server source mới đạt 2 foundation tests; 6 prototype tests được skip đúng cấu hình.
- `TEST_DATABASE_URL=…/framerelay_test pnpm test:integration` đạt 2 tests: migration chạy hai lần, đăng ký hai người, login sai/đúng, hash mật khẩu, session độc lập, logout, expiry và chặn origin lạ. DB dùng Compose test riêng; không migrate DB dev.
- Build đầu phát hiện `runtime` segment config không tương thích Cache Components; đã bỏ cấu hình thừa (Node là mặc định) và build lại đạt.
- Chưa có form đăng nhập, seed hoặc nhóm; các phần này thuộc task tiếp theo. Không thêm dependency/skill, không đổi lockfile. Tài liệu Better Auth chính thức và API của package đã cài được đối chiếu trước tích hợp.

### Bằng chứng T1.2 — 2026-11-09

- Form/client/schemas dưới `src/features/auth/`, routes `/login`, `/account`, script `scripts/seed-accounts.mts`, CSS form và auth E2E setup/spec. Hướng dẫn seed tại backend, cách chạy auth E2E tại testing.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (9 tests), `pnpm build` đạt. `AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e` đạt 4 tests desktop/narrow; 6 prototype tests skip có chủ đích.
- Seed chạy hai lần với credentials ngẫu nhiên truyền qua env trên DB test: còn đúng hai tài khoản, không trùng; đã dọn tài khoản thử.
- E2E phát hiện nhãn mật khẩu gộp helper text; đã tách nhãn và mô tả, chạy lại đạt. Các lượt E2E trước sửa không được tính là pass.
- Không seed DB dev hoặc thay mật khẩu người dùng. Chưa có nhóm; điều hướng session vào shell thật thuộc T3.1.

### Bằng chứng T2.1 — 2026-11-09

- Schema/access/service groups, contract identity schema auth, lỗi request server dùng chung và migration `0002`. Shared không import feature; groups chỉ dùng identity/session public của auth.
- DB integration đạt 3 tests tổng: kiểm tra owner/outsider/member, vô danh, input sai, membership uniqueness, xóa membership mất quyền và transaction lỗi rollback nhóm. Chạy trên DB test riêng. Integration files chạy tuần tự để tránh cạnh tranh migrate trên DB test mới.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (9 tests) và `pnpm build` đạt. UI auth không thay đổi từ E2E T1.2.
- Chưa có mutation thêm thành viên, đổi role/rời nhóm hoặc UI; không mô tả các phần này là đã hoạt động.

### Bằng chứng T2.2 — 2026-11-09

- Membership service và API groups/members; HTTP helpers kiểm tra origin/JSON/32 KiB, lỗi sanitized/no-store. Auth error dùng contract lỗi shared để trả HTTP 401.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (9 tests), `pnpm build` đạt. DB integration đạt 5 tests gồm role kép, owner-only mutation, email chưa tồn tại/trùng, đổi role mất quyền cũ, rời nhóm, owner không rời và assignment lock. Test lock hiện đặt flag trong fixture; M10 cần kiểm chứng tạo Job đánh dấu flag trong cùng transaction.
- UI quản lý membership và E2E HTTP trực tiếp thuộc T3.1. Chưa có Job hoặc gán cặp thực tế.

### Bằng chứng T3.1 và nghiệm thu M09 — 2026-11-09

- UI nhóm trong `src/features/groups/components/`, query hooks/schema responses, shared HTTP client, routes groups và session navigation do app composition truyền vào shared shell. Root chọn danh sách nhóm thật theo session; vô danh thấy giới thiệu/đăng nhập.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (9 tests), `pnpm build` đạt trên source cuối. `TEST_DATABASE_URL=…/framerelay_test pnpm test:integration` đạt 5 tests (lượt cuối khoảng 3,3 giây).
- `AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e` đạt 6 tests: foundation, auth hai contexts, groups ba contexts trên desktop/narrow; 6 prototype tests skip đúng cấu hình. Kiểm tra owner tạo nhóm/thêm người/đổi role, member thấy nhóm, outsider HTTP/UI bị chặn, rời nhóm mất quyền và zoom 200% không tràn ngang.
- Đã xem screenshot `group-workspace.png` desktop/narrow trong output bỏ qua Git. Phát hiện và sửa luồng phản hồi lưu role bị remount; test chờ xác nhận lưu trước refresh. Các lượt E2E lỗi trước đó không tính là pass.
- Hoàn tất T1/T2/T3 của milestone. Seed/API/UI có tài khoản thật và quyền server; chưa có Job, Matrix nghiệp vụ hoặc SSE. Không migrate DB dev, thêm package, đổi lockfile hoặc push.
