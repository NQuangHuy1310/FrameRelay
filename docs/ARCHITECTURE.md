# Kiến trúc FrameRelay

## Tổng quan

FrameRelay có Next.js App Router, tài khoản/session Better Auth, nhóm/membership, Task/Job/Track và submission gửi QC lưu PostgreSQL. Công việc của tôi tại `/inbox` tổng hợp theo Job qua HTTP; thông báo bền vững cập nhật qua SSE và HTTP/refetch với quyền server. Feature QC Matrix có API đọc vùng theo submission và schema ô thưa; grid dùng chung cho prototype và bảng Job; Job có hoàn thành ID, gửi theo ngưỡng, kết quả QC/sửa/xác nhận lưu DB theo người được gán. Full feedback/resubmission chưa triển khai. Code ứng dụng được tổ chức theo feature; App Router giữ các entry points của framework.

## Bản đồ module hiện tại

```text
src/
  app/                           # Root providers, API adapters và session composition
    (workspace)/                 # AppShell và routes nghiệp vụ, giữ nguyên URL
    login/                       # AuthLayout nhận children; page chỉ render AuthForm
  features/
    auth/                       # Identity schema, session, auth client và forms
    groups/                     # Membership, quyền, catalog lỗi, API services và UI nhóm
    jobs/                       # Task, Job/assignment, Track/ranges, API và workspace
      components/
        task/                   # Container Task/Job, navigation, danh sách, dialog và empty states
        forms/                  # Form tạo Task/Job, assignment và ngưỡng gửi QC
        workspace/              # Job workspace và trạng thái tải/lỗi trang
        matrix/                 # Bảng Job, cột hoàn thành, CSS và trạng thái tải thêm
          toolbar/              # Điều hướng frame và chú giải
          actions/              # Workflow, feedback và popover ngưỡng gửi
    activity/                   # Activity schema và transactional writer
    notifications/              # Durable notification/counter và transactional writer
    submissions/                # Submission/ranges và service gửi QC nguyên tử
    qc-matrix/
      server/                   # Schema ô thưa/mã lỗi và đọc vùng theo submission
      schemas.ts                # Zod query/response API nghiệp vụ
      region-contract.ts        # Zod query/response đọc vùng hữu hạn
      matrix-types.ts           # Kiểu dữ liệu hiển thị
      components/               # AG Grid Community và editor nhiều mã
      prototype/                # Fixture/UI trong bộ nhớ, không nối workflow chính
    overview/
      overview-data.ts          # Phép tổng hợp số liệu hiển thị
      components/
        overview-page.tsx       # Server Component heading
        overview-dashboard.tsx  # Client filter, thẻ thống kê và bảng
        overview-charts.tsx     # Recharts cho Job/Task
  shared/
    components/
      layout/app-shell.tsx      # Khung điều hướng, header/account slot và footer dùng chung
      templates/split-layout.tsx # Template 50/50 nhận introduction/children, mobile xếp dọc
      templates/page-layout.tsx # Bố cục nội dung trang nhận header/children
      templates/workspace-content.tsx # Vùng main/cuộn với mode document/workspace
      templates/page-loading.tsx # Vùng loading trang không phụ thuộc bố cục
      molecules/page-header.tsx # Tiêu đề, mô tả, điều hướng và actions trung lập domain
      molecules/content-loading.tsx # Loading vùng nội dung, không phụ thuộc query
      molecules/query-error.tsx # Lỗi tải dữ liệu với nội dung và retry tùy chỉnh
      atoms/loading-mark.tsx    # Biểu tượng tải màu dùng CSS, hỗ trợ reduced motion
      molecules/multi-select.tsx # UI chọn nhiều giá trị qua props, không gọi API
      ui/                       # Bộ component shadcn base-nova (Base UI)
    hooks/                      # Hook viewport, code highlighting và tương tác multi-select
    lib/highlighter.tsx         # Shiki tải language theo nhu cầu
    providers/query-provider.tsx
    config/env-schema.ts        # Zod schema thuần, dùng được trong unit tests
    lib/utils.ts                # cn helper
    server/
      env.ts                    # Đọc/validate server env
      db/index.ts               # Lazy pg pool và Drizzle client
      db/schema.ts              # Bảng kiểm chứng hạ tầng
```

Schema path được khai báo trong [drizzle.config.ts](../drizzle.config.ts). [components.json](../components.json) chỉ shadcn tới aliases shared. Bộ component gốc nằm ở [shared UI](../src/shared/components/ui), hook ở [shared hooks](../src/shared/hooks), helper Shiki ở [highlighter](../src/shared/lib/highlighter.tsx). [Quy ước Atomic Design](engineering/design-system.md#atomic-design--quy-ước-đã-chốt-2026-11-09) chỉ áp dụng cho component tự viết, trung lập domain trong `src/shared/components`; UI nghiệp vụ giữ cấu trúc theo trách nhiệm tại `src/features/<feature>/components`, không chia cấp atomic; các màn hình hiện hữu và AppShell vẫn ở vị trí đang mô tả trong bản đồ. [Vitest config](../vitest.config.mts) phát hiện unit tests foundation cùng `*.test.ts` dưới features/shared. [Playwright config](../playwright.config.ts) quản lý browser journeys ở tests/e2e.

## Luồng render và truy cập dữ liệu

```mermaid
flowchart TD
  Layout[app/layout] --> Provider[Query provider]
  Layout --> Workspace[Workspace layout]
  Workspace --> Nav[app/session-navigation]
  Nav --> Auth[auth/session]
  Workspace --> Shell[shared AppShell với account slot]
  Layout --> Login[Login: giới thiệu dự án và AuthForm]
  Shell --> Route[Workspace overview page]
  Route --> Overview[Session và tổng quan]
  Overview --> Dashboard[Dashboard và biểu đồ Recharts]
  Dashboard --> OverviewAPI[GET api/overview]
  OverviewAPI --> Services
  GroupsRoute[Workspace groups page] --> Auth
  GroupsRoute --> Groups[UI nhóm khi có session]
  Groups --> API[app/api groups/jobs]
  API --> Services[Feature services và quyền]
  Inbox[Inbox/notifications UI] --> ReadAPI[app/api submissions/notifications]
  ReadAPI --> Services
  Services --> DB[shared DB infrastructure]
  DB --> Env[validated server env]
  DB --> PG[(PostgreSQL)]
```

[Root layout](../src/app/layout.tsx) ghép providers. [Workspace layout](../src/app/%28workspace%29/layout.tsx) ghép AppShell cho các routes nghiệp vụ, truyền slot navigation theo session từ [session navigation](../src/app/session-navigation.tsx) sau Suspense. Shared shell không import feature. AppShell ghép các primitive từ `ui/sidebar.tsx` qua SidebarProvider: sidebar cố định trên desktop, mở dạng Sheet trên màn hình nhỏ; header và footer nằm ngoài vùng nội dung; footer giữ ở đáy flex shell cao 100dvh, không phủ lên nội dung. [RouteWorkspaceContent](../src/app/workspace-content.tsx) đọc pathname hiện tại trong Suspense và chọn mode cho [WorkspaceContent](../src/shared/components/templates/workspace-content.tsx): route `/groups/[groupId]/jobs/[jobId]` dùng workspace toàn chiều rộng, giới hạn chiều cao và để Matrix cuộn riêng; các route còn lại dùng document với main tối đa 1380px và vùng `.workspace-content` cuộn tự nhiên. Quy tắc kích thước/khoảng cách nằm trong Tailwind của shared shell/template. Feature không thay đổi ancestor bằng `:has`; route Job được Activity giữ ẩn không ảnh hưởng mode của route đang mở. AppShell vẫn là Server Component, nhận nội dung, navigation và account qua slots. Slot navigation chứa liên kết sidebar; [SessionAccount](../src/app/session-account.tsx) xác minh session tại tầng app và truyền menu tài khoản vào cuối header, sau chuông thông báo và nút theme. [UserDropdown](../src/features/auth/components/user-dropdown.tsx) dùng Tailwind, không phụ thuộc sidebar, mở menu xuống dưới; desktop hiện tên/caption bên cạnh avatar, mobile chỉ hiện avatar và giữ đầy đủ tên/email trong menu. Footer có chữ 12px, mô tả cộng tác và ghi nhận Nguyễn Quang Huy là người tạo; tự xuống dòng khi thiếu chiều rộng. Session navigation tạo mảng liên kết; [SidebarNavigation](../src/shared/components/molecules/sidebar-navigation.tsx) render bằng `map`, đánh dấu route active và đóng Sheet khi chọn liên kết trên mobile. [SidebarSkeleton](../src/shared/components/layout/sidebar-skeleton.tsx) thay nội dung khi session đang tải. Topbar chứa nút bật/tắt sidebar, slot breadcrumb và slot actions. [SessionNotifications](../src/app/session-notifications.tsx) kiểm tra session tại tầng app và truyền [runtime thông báo](../src/app/notification-runtime.tsx) gồm chuông và kết nối stream vào actions; sidebar không có mục Thông báo. Shared shell chỉ nhận slot, không import feature. [RouteBreadcrumbs](../src/app/route-breadcrumbs.tsx) thuộc tầng app, đọc route và dùng lại query của feature để ghép nhãn nhóm/Task/Job/lượt gửi; [AppBreadcrumbs](../src/shared/components/molecules/app-breadcrumbs.tsx) chỉ render danh sách qua props, có liên kết tới các cấp cha và đánh dấu trang hiện tại. Breadcrumb giữ một dòng, cuộn ngang trong vùng riêng khi thiếu chiều rộng; nhãn dài có ellipsis và title, không làm header tăng chiều cao khi phóng to. Không hiển thị UUID trong breadcrumb. [Route tổng quan](../src/app/%28workspace%29/page.tsx) render [OverviewPage](../src/features/overview/components/overview-page.tsx) kiểm tra session sau Suspense; khách thấy liên kết đăng nhập, người có session tải thống kê database. Danh sách nhóm nằm ở `/groups`, được bảo vệ bằng session. [Query provider](../src/shared/providers/query-provider.tsx) là Client Component, tạo QueryClient theo instance bằng lazy useState; mặc định staleTime 30 giây, retry một lần.

[Dashboard](../src/features/overview/components/overview-dashboard.tsx) dùng [TanStack Query](../src/features/overview/hooks/use-overview.ts) với query key theo user, tải `/api/overview`, có loading/error/retry và trạng thái chưa có nhóm. [Read service](../src/features/overview/server/read-service.ts) xác minh session rồi ghép ba contract hẹp: [Groups](../src/features/groups/server/overview-contract.ts), [Jobs](../src/features/jobs/server/overview-contract.ts), [Submissions](../src/features/submissions/server/overview-contract.ts). Mỗi truy vấn scope theo membership hiện tại; owner xem toàn bộ Job, cặp chỉ xem Job được gán đúng role. Tổng người loại trùng user giữa các nhóm; từng nhóm đếm membership. API trả DTO số liệu qua [Zod schema](../src/features/overview/schemas.ts), không trả danh sách user. Bộ lọc Group xử lý trong bộ nhớ; thẻ/bảng/biểu đồ dùng cùng dữ liệu. `pending`, `changes_requested`, `accepted` lần lượt tương ứng Chờ QC/Cần sửa/Đã QC; không suy diễn trạng thái lượt từ ô Matrix. Lượt gửi lại cũng được đếm. HTTP no-store và refetch khi mở trang/focus; chưa cập nhật qua SSE. Dashboard dùng utility Tailwind trực tiếp, container queries theo chiều rộng vùng nội dung và biến màu biểu đồ sáng/tối trên component gốc; không có stylesheet riêng.

[getDatabase](../src/shared/server/db/index.ts) tạo client lazy; pg pool tối đa 10 connections/process, connection timeout 5 giây. [getServerEnv](../src/shared/server/env.ts) parse process.env khi được gọi; được instrumentation gọi trước khi server Node nhận request. [Env schema](../src/shared/config/env-schema.ts) yêu cầu PostgreSQL URL, secret tối thiểu 32 ký tự và auth URL hợp lệ. Module schema thuần không đọc env hay tạo pool.

## Bố cục trang nghiệp vụ

[PageLayout](../src/shared/components/templates/page-layout.tsx) nhận header và children, chuẩn hóa khoảng cách nội dung mà không tạo main lồng nhau; variant document dùng khoảng cách dọc, variant workspace dùng flex/min-height:0 cho nội dung chiếm phần còn lại. [PageHeader](../src/shared/components/molecules/page-header.tsx) có title và các slot description/metadata/actions; tiêu đề nghiệp vụ 24px dùng Tailwind tại component; Job thu gọn còn 18px trên màn hình nhỏ. Cả hai không khai báo use client, không đọc session hay dữ liệu nghiệp vụ; khi import từ feature client, chúng thuộc cây client của feature đó.

Các màn hình Overview, Groups, Group, Job, Submission, Inbox, Notifications và Account dùng cấu trúc này. Feature tiếp tục sở hữu query, nội dung và quyền hiển thị; Inbox/Notifications đặt header ngoài panel. Account giữ giới hạn chiều rộng và hai mục đóng/mở. Đăng nhập giữ bố cục riêng. [PageLoading](../src/shared/components/templates/page-loading.tsx) bố trí vùng tải trung tâm, dùng cùng [ContentLoading](../src/shared/components/molecules/content-loading.tsx) và [LoadingMark](../src/shared/components/atoms/loading-mark.tsx) với fallback điều hướng; không mô phỏng bố cục từng trang. Routes và AppShell không thay đổi trách nhiệm.

## Ranh giới module

Chiều phụ thuộc là app → features → shared; app cũng có thể dùng shared. Shared không tham chiếu feature; feature không tham chiếu App Router. [OverviewPage](../src/features/overview/components/overview-page.tsx) ghép dashboard từ module cụ thể trong feature; không có barrel trộn server/client.

[DB client](../src/shared/server/db/index.ts) và [server env](../src/shared/server/env.ts) có server-only guard. [DB schema](../src/shared/server/db/schema.ts) chỉ mô tả bảng, được CLI đọc độc lập. UI dùng class/theme từ [global stylesheet](../src/app/globals.css); auth dùng Tailwind trong các component bọc [AccountSection](../src/features/auth/components/account-section.tsx), [AuthFormLayout](../src/features/auth/components/auth-form-layout.tsx) và `AuthFormActions`; nội dung truyền qua children, không có stylesheet riêng.

## Contracts và invariants đang thực thi

- Route `/` luôn hiển thị dashboard minh họa. `/groups`, `/groups/[groupId]` và `/account` kiểm tra session server; services/API kiểm tra lại session và membership. Empty/loading/error nhóm dùng kết quả HTTP thật qua TanStack Query.
- Bảng [infrastructure_checks](../src/shared/server/db/schema.ts) có key primary key và created_at mặc định now(). [Migration đầu tiên](../drizzle/0000_minor_vampiro.sql) tạo bảng này; [migration script](../scripts/migrate.mjs) dùng SQL đã quản lý trong Git.
- Browser không import runtime DB/env. Font được import từ package local trong [layout](../src/app/layout.tsx).
- Unit tests env không đọc .env hoặc kết nối DB. [Integration test](../tests/integration/database.test.ts) yêu cầu URL database test riêng và từ chối URL trùng database dev.

## Cấu hình vận hành

[Compose](../compose.yaml) gồm app, PostgreSQL và tác vụ migrate một lần. App phụ thuộc migrate thành công; DB dùng named volume. Cổng public mặc định của app bind localhost; DB không public theo cấu hình mặc định. [Dev override](../compose.dev.yaml) và [test Compose](../compose.test.yaml) cung cấp cấu hình phục vụ phát triển/kiểm thử riêng.

[Scripts dev](../package.json) ghép `db:up` rồi `dev:next`: `pnpm dev` chờ PostgreSQL Docker healthy trước khi chạy Next.js trên host, bind loopback cổng 3000. Không tự dừng app Docker, sửa env hoặc migrate. `dev:setup` dành cho khởi tạo/cập nhật schema; `dev:next` được Playwright/prototype dùng trực tiếp để tách DB kiểm thử khỏi DB dev. Ctrl+C chỉ dừng Next.js, DB giữ chạy.

Biến môi trường khai báo trong [.env.example](../.env.example); validation ứng dụng được định nghĩa tại [env schema](../src/shared/config/env-schema.ts). Không lưu giá trị secret trong tài liệu.

## QC Matrix kỹ thuật độc lập

[Contract đọc vùng](../src/features/qc-matrix/region-contract.ts) kiểm tra query range đóng, tối đa 200 frame/50 Track, payload JSON 2 MiB, thứ tự Track/cursor, ranges trong cửa sổ và ô thưa hợp lệ. [Mô tả contract](engineering/matrix-region-contract.md) phân biệt phạm vi tồn tại với kết quả kiểm tra. Contract này vẫn dùng cho prototype; API đọc nghiệp vụ được mô tả bên dưới. API ghi ô trên Job được mô tả ở phần action theo phân công bên dưới.

[MatrixGrid](../src/features/qc-matrix/components/matrix-grid.tsx) dùng AG Grid Community, ID Track ổn định và column ID theo frame. Cấu hình mặc định và cột hoàn thành giữ ổn định trong cả selection/mutation/refetch; cột hoàn thành dùng snapshot đồng bộ trong layout effect và `refreshCells` chỉ cho completion với so sánh giá trị và memo renderer. Jobs dùng selector structural sharing giữ identity hàng/ô frame khi dữ liệu hiển thị không đổi; pending Annotator không dựng lại rows frame; chọn lại cùng ô không cập nhật state. Animation hàng tắt khi nối dữ liệu; rowBuffer 5 và virtualization hai chiều tiếp tục do AG Grid quản lý. [Editor](../src/features/qc-matrix/components/error-code-editor.tsx) nhận danh mục qua props, lựa chọn nháp qua controlled editor API; Enter commit, Escape cancel, Tab/Shift+Tab commit rồi chuyển ô. Keyboard suppression tránh AG Grid xử lý phím trước React popup. CSS grid/editor ở `components/matrix.css`, dùng chung cho prototype và màn hình Job. MatrixGrid là contract UI công khai qua props, không phụ thuộc jobs; jobs chuyển Track/ranges thành MatrixRow. Chế độ mặc định giữ editor prototype; chế độ spreadsheet thêm ID/Class cố định, số frame và màu theo trạng thái, hỗ trợ readOnly.

[Fixture](../src/features/qc-matrix/prototype/fixture.ts) chỉ tạo Track/ranges/kết quả trong trang và cửa sổ được yêu cầu; [UI thử](../src/features/qc-matrix/prototype/prototype-page.tsx) chuyển vùng, mô phỏng loading/error/empty, giữ chỉnh sửa đã commit bằng Map trong phiên bộ nhớ. Map tăng theo số ô đã sửa, không phải toàn bộ video; refresh xóa mọi thay đổi. Prototype giữ nháp trong bộ nhớ; workflow Job dùng trạng thái sửa lỗi, revision và quyền server riêng. Không có import feature này từ route `/` hoặc shared.

[Harness kiểm thử](../scripts/matrix-prototype.mts) chỉ tạo adapter `/matrix-prototype` trong lần chạy được yêu cầu, từ chối ghi đè file đã tồn tại và gỡ adapter khi kết thúc/SIGTERM/SIGINT. Route này không có trong source bàn giao hoặc production build thông thường; [Playwright config](../playwright.config.ts) dùng server riêng cổng 3108, không tái sử dụng server khác cho prototype.

## Auth server

[Schema auth](../src/features/auth/server/schema.ts) sở hữu users/accounts/sessions/verifications, FK cascade và indexes; [Drizzle config](../drizzle.config.ts) liệt kê schema feature độc lập với runtime shared. Shared DB không import feature; [factory auth](../src/features/auth/server/create-auth.ts) truyền schema trực tiếp cho adapter trong transaction.

[Auth route](../src/app/api/auth/[...all]/route.ts) chuyển GET/POST cho Better Auth; đăng ký email/password local được bật, mật khẩu 12–128 ký tự. Session lưu DB, cookie cache tắt; [session contract](../src/features/auth/server/session.ts) kiểm tra qua API thư viện, không tự giải mã token. [Instrumentation](../src/instrumentation.ts) validate cấu hình trước khi server Node nhận request. Factory/auth/session đều có `server-only`; schema CLI thuần không đọc env. Không có OAuth/email delivery hoặc role global.

[Layout đăng nhập](../src/app/login/layout.tsx) ghép [AuthLayout](../src/features/auth/components/auth-layout.tsx) dạng Server Component bên ngoài AppShell; [page](../src/app/login/page.tsx) chỉ render AuthForm. AuthLayout nhận `children`, truyền [AuthIntroduction](../src/features/auth/components/auth-introduction.tsx) vào slot introduction của [SplitLayout](../src/shared/components/templates/split-layout.tsx). Template shared chỉ sở hữu bố cục 50/50 full viewport, không import feature; viewport hẹp xếp dọc. AuthLayout sở hữu brand, tools/theme và footer, không import AuthForm. Chế độ đăng ký dùng cùng bố cục tại `/login`. AuthLayout scope palette đen/trắng/xám bằng Tailwind arbitrary properties và dark variants; toàn bộ layout/nội dung dùng utility trong TSX, không có stylesheet riêng. [Form tài khoản](../src/features/auth/components/auth-form.tsx) dùng [hook đăng nhập/đăng ký](../src/features/auth/hooks/use-authenticate.ts) với React Hook Form/Zod và Better Auth client, có lỗi theo trường, trạng thái pending và lỗi kết nối. [AuthFields](../src/features/auth/components/auth-fields.tsx) dùng Controller và FieldGroup, truyền fieldState.error cho từng trường. Các form đăng nhập, hồ sơ và mật khẩu dùng chung [AuthField](../src/features/auth/components/auth-field.tsx) ghép Field/FieldLabel/Input/FieldDescription/FieldError, liên kết hint/lỗi qua aria-describedby, cùng [AuthFeedback](../src/features/auth/components/auth-form-layout.tsx) cho thông báo kết quả; [AccountSection](../src/features/auth/components/account-section.tsx) sở hữu cấu trúc đóng/mở của hai khối account. [Trang account](../src/app/%28workspace%29/account/page.tsx) đọc session sau Suspense và chỉ đưa tên/email vào [màn hình hồ sơ](../src/features/auth/components/account-page.tsx); không truyền session token xuống client. [Form hồ sơ](../src/features/auth/components/profile-form.tsx) dùng React Hook Form/Zod, gọi Better Auth `updateUser` để sửa tên hiển thị qua session hiện tại; [hook validation server](../src/features/auth/server/profile-validation.ts) chuẩn hóa tên và giới hạn 1–100 ký tự. Lưu thành công refresh server để cập nhật sidebar; email đăng nhập chỉ đọc. Hồ sơ và đổi mật khẩu nằm trong hai mục `details/summary` đóng/mở độc lập tại `/account`; hồ sơ mở mặc định, mục mật khẩu mở sẵn khi query `section=password`. Login/logout xóa TanStack Query cache để tránh giữ dữ liệu tài khoản trước; điều hướng bằng Next router và refresh. [UserDropdown](../src/features/auth/components/user-dropdown.tsx) chỉ nhận tên/email, hiển thị avatar chữ cái và các mục thông tin cá nhân, đổi mật khẩu, đăng xuất; logout dùng [hook auth](../src/features/auth/hooks/use-sign-out.ts). [Route đổi mật khẩu cũ](../src/app/%28workspace%29/account/password/page.tsx) chuyển hướng tới `/account?section=password#password`; route account kiểm tra session trước khi render [form đổi mật khẩu](../src/features/auth/components/change-password-form.tsx). Form kiểm tra mật khẩu hiện tại, độ dài 12–128 ký tự và xác nhận trùng bằng Zod, gọi Better Auth `changePassword` với `revokeOtherSessions: true`; server thư viện xác minh mật khẩu và ghi mật khẩu/session trong transaction của adapter. [Seed](../scripts/seed-accounts.mts) nhận tài khoản từ env, không in credentials và không ghi đè tài khoản đã có.

## Groups và membership server

[Schema groups](../src/features/groups/server/schema.ts) lưu nhóm/người tạo và membership duy nhất theo nhóm + user. [Identity schema công khai](../src/features/auth/identity-schema.ts) chỉ xuất reference user để features khai báo FK, không xuất credentials hoặc repository.

[Service groups](../src/features/groups/server/service.ts) tạo nhóm cùng membership người tạo trong transaction; danh sách nhóm lọc theo user đã xác thực. [Access contract](../src/features/groups/server/access.ts) đọc session và membership từ DB ở mỗi lần gọi; trả quyền owner theo người tạo, không cấp role global. Khi tạo nhóm có thể truyền hai danh sách email Annotator/QC; service chuẩn hóa, gộp email trùng trong mỗi vai trò, từ chối email xuất hiện ở cả hai vai trò và tra tài khoản đã đăng ký qua [initial members](../src/features/groups/server/initial-members.ts). Nhóm, tất cả memberships và catalog lỗi được ghi trong cùng transaction; email chưa đăng ký làm toàn bộ yêu cầu thất bại. Owner mặc định chưa có vai trò Annotator/QC, nhưng được gán nếu email của mình có trong danh sách tương ứng. Field `hasAssignments` mặc định false và được service tạo Job đặt trong cùng transaction; đã có assignment thì không đổi role/rời nhóm.

[Membership service](../src/features/groups/server/membership-service.ts) cho owner thêm tài khoản đã có bằng email và đổi role; thành viên được tự rời hoặc owner loại thành viên trước assignment. Owner không rời nhóm. Các mutations khóa hàng group trong transaction rồi đọc lại quyền. API thêm/đổi vai trò từ chối đồng thời Annotator và QC; UI chọn một vai trò sẽ bỏ vai trò kia. DTO vẫn đọc được membership cũ kiêm role, không tự thay dữ liệu đã có. Membership có `hasAssignments` không đổi role/rời nhóm; việc đánh dấu khi tạo Job cần dùng cùng khóa group.

[HTTP helpers](../src/shared/server/http.ts) giới hạn JSON mutations 32 KiB, yêu cầu origin trùng auth URL và trả lỗi đã làm sạch/no-store. [Routes groups](../src/app/api/groups/route.ts) chỉ chuyển dữ liệu tới feature services; không tin user ID/role do client gửi. Không có invite email hoặc tự join bằng ID nhóm.

[UI nhóm](../src/features/groups/components/groups-page.tsx) hiển thị thẻ responsive có tên nhóm, người tạo, ngày tạo, vai trò hiện tại và số thành viên/Annotator/QC, tối đa bốn tên thành viên kèm avatar chữ cái và số thành viên còn lại. Query danh sách chỉ trả nhóm có membership, đếm cả owner và mỗi tài khoản một lần trong từng vai trò. [Dialog tạo nhóm](../src/features/groups/components/create-group-dialog.tsx) nhận tên và hai multi-select Annotator/QC tùy chọn. [API tìm tài khoản](../src/app/api/groups/member-options/route.ts) gọi [member options](../src/features/groups/server/member-options.ts), kiểm tra session và trả ID/tên/email của toàn bộ tài khoản đã đăng ký. UI dùng một query chung cho hai vai trò, mở danh sách ngay khi focus và lọc tên/email trong bộ nhớ khi gõ. UI [MultiSelect](../src/shared/components/molecules/multi-select.tsx) nhận options/giá trị/từ khóa/trạng thái qua props và không phụ thuộc groups; các phần UI được tách tại `shared/components/molecules/multi-select/`, [useMultiSelect](../src/shared/hooks/use-multi-select.ts) quản lý mở/đóng, bàn phím, giới hạn lựa chọn và sự kiện action; wrapper MemberMultiSelect chỉ ghép props; [useMemberPicker](../src/features/groups/hooks/use-member-picker.ts) giữ từ khóa, lọc tài khoản, exclusion và action chuyển vai trò trong feature. Form dùng Controller/RHF, zodResolver và Field/Input có sẵn. Hai danh sách vai trò loại trừ nhau; chip hiển thị tên, có tooltip email và vùng chip cuộn ngang cùng nút thêm có Tooltip; dòng tìm kiếm nằm trong dropdown. Combobox không cho tạo email mới, hiển thị loading/error/retry/không tìm thấy; giữ dữ liệu khi lỗi và khóa đóng khi mutation pending. UI lấy dữ liệu qua [query hooks](../src/features/groups/hooks/queries.ts) và [mutation hooks](../src/features/groups/hooks/use-group-mutations.ts); lớp API validate response Zod, invalidate cache và điều hướng sau mutation. [useCreateGroup](../src/features/groups/hooks/use-create-group.ts) quản lý form và chuyển thành viên giữa hai vai trò; [useCreateGroupDialog](../src/features/groups/hooks/use-create-group-dialog.ts) quản lý mở/đóng, reset và Escape; [useAddMemberForm](../src/features/groups/hooks/use-add-member-form.ts) và [useMemberRow](../src/features/groups/hooks/use-member-row.ts) giữ logic thêm thành viên, draft vai trò và handlers. Components nhóm dùng Tailwind trực tiếp, không có stylesheet riêng. [Trang nhóm](../src/features/groups/components/group-page.tsx) chỉ hiện quản lý cho owner; API vẫn tự kiểm tra quyền. Draft role tách dữ liệu đã lưu; refresh sau thông báo thành công giữ dữ liệu. Chuyển nhóm dùng URL, không lưu nhóm đang chọn thành quyền trong cookie/client.

## Tạo Job và assignment

[Schema Job](../src/features/jobs/server/schema.ts) thuộc jobs, có bounds frame đóng và FK composite giữ assignment trong cùng group. [Service tạo Job](../src/features/jobs/server/service.ts) dùng [assignment contract](../src/features/groups/server/assignment-contract.ts) để khóa group, kiểm tra owner và role/cặp khác người rồi đặt `hasAssignments` trong cùng transaction. Insert lỗi rollback cả flag. [Schema assignment public](../src/features/groups/assignment-schema.ts) chỉ cung cấp FK; groups không import jobs. Chưa có cập nhật assignment của Job đã tồn tại.

[Job access](../src/features/jobs/server/access.ts) kiểm tra session, membership hiện tại và assignment; owner chỉ có quyền xem nếu không phải người được gán. [Job read service](../src/features/jobs/server/read-service.ts) lọc danh sách theo nhóm/assignment; API chi tiết và danh sách là adapters mỏng trong app. Tên/người của cặp được đọc qua contract groups có membership, không đọc repository riêng tư.

[Track service](../src/features/jobs/server/track-service.ts) cho Annotator của Job khai báo Track trong transaction khóa Job, kiểm tra bounds và chuẩn hóa ranges qua [range utilities](../src/features/jobs/ranges.ts). [Schema Track/ranges](../src/features/jobs/server/schema.ts) có uniqueness theo Job/Track key; không tạo tích Descartes Track × frame. API đọc theo cursor UUID, tối đa 50 Track/lần và tối đa 200 ranges đã khai báo/Track. Query/mutation đọc lại Job access; QC/owner không được ghi Track nếu không phải Annotator được gán. Chưa có sửa/xóa Track hoặc thay bounds Job.

[Catalog lỗi](../src/features/groups/server/error-catalog.ts) là dữ liệu sở hữu bởi groups, keyed theo group/code, được đọc sau membership check. [Dữ liệu ban đầu](../src/features/groups/default-error-codes.ts) seed khi tạo nhóm trong cùng transaction; migration seed các nhóm đã có. UI/Matrix phải lấy catalog qua contract hoặc API; không dùng hằng số seed làm nguồn logic ứng dụng.

[Workspace nhóm](../src/app/%28workspace%29/groups/[groupId]/workspace.tsx) ghép GroupPage và GroupJobs trong app, dùng cùng Query cache để danh sách thành viên/role cập nhật vào form Job; groups không import jobs. Workspace dùng `useSyncExternalStore` với server snapshot `false` để server và lần hydrate đầu cùng render PageLoading; sau hydrate mới render nội dung query. Điều này giữ HTML nhất quán khi cache trình duyệt đã có dữ liệu trước khi boundary streaming hydrate, đồng thời dùng cache ngay khi chuyển trang thuần client. [Route Job](../src/app/%28workspace%29/groups/[groupId]/jobs/[jobId]/page.tsx) nằm ở `/groups/[groupId]/jobs/[jobId]`, yêu cầu session/UUID và [Job access](../src/features/jobs/server/access.ts) đúng Group. [JobWorkspace](../src/features/jobs/components/workspace/job-workspace.tsx) giữ snapshot hydration khi breadcrumb đã làm nóng cache. [MatrixGrid](../src/features/qc-matrix/components/matrix-grid.tsx) tải động AG Grid Community, cố định ID bên trái và cột Hoàn thành bên phải, ẩn Class, tối đa 200 frame/vùng, mỗi request 50 ID và cuộn tải thêm ID. Jobs tạo ID số theo objectCount qua contract đọc trang; ID mới có range toàn Job, ID cũ giữ ranges đã lưu. Grid Job dùng API đọc/ghi có quyền; không cho sửa ô ngoài range. Cột cuối có checkbox hoàn thành toàn ID và số frame chờ gửi/đã gửi; action gửi/sửa trên toolbar và lịch sử được mô tả ở phần tiếp theo. Workspace dùng flex/min-height:0 để bảng cuộn riêng; Job truyền `fillContainer` cho MatrixGrid để root bảng dùng h-full qua Tailwind, không giữ chiều cao prototype 560px. Các cột frame spreadsheet có flex:1/minWidth 48px, chia đều chiều ngang còn lại khi ít frame và cuộn ngang khi tổng chiều rộng tối thiểu vượt viewport; ID/Hoàn thành tiếp tục ghim hai bên. Không có vùng action hoặc thông báo dưới bảng; feedback lỗi phía trên có vùng cuộn giới hạn trên viewport thấp. Chú giải/editor dùng catalog DB cùng nguồn; prototype tiếp tục giữ nháp độc lập. Full form gửi range/feedback cũ chưa được đưa trở lại.


[Scope contract](../src/features/jobs/server/scope-contract.ts) cho workflow sau đọc Job/Track/ranges trong transaction của bên gọi, kiểm tra lại actor membership/assignment và Track thuộc Job; không xuất repository/schema riêng tư. Actor phải lấy từ session đã xác minh tại service boundary. Ranges đã lưu được giữ nguyên; không có mutation sửa phạm vi hoặc xóa Track.

## Durable notifications và activity

[Notification writer](../src/features/notifications/server/write-contract.ts) nhận transaction của workflow, validate payload version 1 và recipient membership, khóa/cộng [counter theo recipient](../src/features/notifications/server/schema.ts) rồi ghi event và gọi pg_notify bằng ID. PostgreSQL giao signal sau commit; rollback không tạo event/cursor bền vững. Khóa counter tới commit bảo đảm thứ tự cursor của từng recipient khớp commit, không dùng sequence làm giả định commit order.

[Activity writer](../src/features/activity/server/write-contract.ts) kiểm tra actor Job access và ghi snapshot trước/sau đã validate, tối đa 16 KiB, trong transaction caller. [Job FK reference](../src/features/jobs/scope-schema.ts) cho phép schema hai feature ràng buộc group/Job mà không đọc repository private. Activity có API theo Job với query `action`/`actorId` tùy chọn được validate/lọc kết hợp trước limit; seek cursor theo timestamp/UUID gốc trong PostgreSQL và kiểm tra quyền Job. [Dialog lịch sử](../src/features/activity/components/job-activity-dialog.tsx) giữ header/bộ lọc/nút đóng ngoài vùng cuộn; [feed](../src/features/activity/components/job-activity-feed.tsx) dùng TanStack infinite query, cache theo Job/action/actorId và tự tải khi gần cuối, có tải thêm/thử lại. [Item](../src/features/activity/components/job-activity-item.tsx) bố trí người/nội dung trái, badge/thời điểm phải trên desktop và xuống dòng trên mobile. Response API có `total` đếm toàn bộ Job/action/actorId trong cùng transaction đọc, không áp cursor; `actors` chứa ID/tên người đã có lịch sử trong Job, độc lập bộ lọc/cursor. Feed hiển thị tổng cạnh hai Select shared thao tác/người thực hiện. Notification/submission có HTTP riêng; SSE chỉ báo thay đổi bàn giao, không phát mọi activity.

## Gửi submission

[Service submission](../src/features/submissions/server/service.ts) xác thực Annotator, khóa Job rồi đọc lại assignment và Track scope trong transaction. Ranges đóng được chuẩn hóa, phải nằm trong ranges tồn tại của Track; overlap cùng Track/frame của submission pending bị từ chối. Job lock làm check/insert an toàn giữa các request cạnh tranh.

[Schema submission](../src/features/submissions/server/schema.ts) có composite FK phạm vi, idempotency uniqueness theo Job/Annotator/key và indexes Inbox/overlap. Payload chuẩn hóa được hash để retry cùng key trả lại bản cũ, khác payload trả conflict. Cùng transaction ghi submission/ranges, activity và notification tới QC của Job; signal chỉ giao sau commit. [POST adapter](../src/app/api/jobs/[jobId]/submissions/route.ts) áp dụng HTTP JSON/origin/size boundary. Inbox và deep link đọc được qua HTTP; feedback workflow chưa triển khai.

[Submission form](../src/features/submissions/components/submission-form.tsx) chọn Track theo trang hữu hạn, giữ selections/ranges giữa các trang và cho sửa ranges trước gửi. Payload không đổi dùng lại key sau lỗi kết nối; thay payload sinh key mới. Form không còn được ghép vào trang Job; jobs không import submissions. Response/schema và query keys dùng module công khai; không tải mọi Track mặc định.

[Inbox/read services](../src/features/submissions/server/read-service.ts) giới hạn page tối đa 50, lọc recipient/sender và membership hiện tại. Chi tiết/Job history kiểm tra Job access; Track labels lấy qua public scope reference chỉ phục vụ authorized read join. Cursor dùng tuple timestamp/UUID từ hàng DB gốc để giữ microsecond precision. DTO loại request hash/key khỏi read responses.

[Notification HTTP service](../src/features/notifications/server/service.ts) lọc recipient + membership/role/assignment hiện tại, phân trang cursor và mark-read idempotent; owner không đọc/đánh dấu thông báo của người khác. API danh sách trả `unreadCount` trên toàn bộ phạm vi được phép, độc lập cursor. UI hàng đợi `/inbox`, `/notifications` và `/submissions/[submissionId]` dùng Query/Zod, có tải lại và deep link đúng phạm vi. [Feed thông báo](../src/features/notifications/components/notification-feed.tsx) dùng chung cho popover header và trang đầy đủ: [infinite query](../src/features/notifications/hooks/use-notifications.ts) theo user nối trang cursor giảm dần, observer trong vùng cuộn tải thêm, lỗi giữ item cũ và có thử lại/tải thêm thủ công. Item dùng chữ/chấm màu phân biệt đã đọc/chưa đọc và icon check cuối dòng để đánh dấu đã đọc. [App orchestration](../src/app/notification-feed.ts) ghép metadata từ [contract submissions](../src/features/submissions/server/notification-context-contract.ts) theo session và assignment hiện tại, kiểm tra trùng scope Job/nhóm trước khi trả DTO: tên Job, Task, nhóm, Annotator và QC cùng trạng thái lượt gửi. Contract đọc batch tối đa 50 lượt gửi qua public schema references, không tạo chiều phụ thuộc notifications → submissions. Mark-read/replay giữ record gốc; client merge mark-read để giữ context. Tên là dữ liệu hiện tại, không phải snapshot thời điểm event. Item mô tả hành động theo kind và người thực hiện, không suy từ trạng thái hiện tại của submission; `feedback.ready` hiện chưa có workflow phát sinh. Nhấn item mở Job theo scope lượt gửi và mark-read; nút check riêng vẫn hoạt động. Mutation cập nhật cache sau xác nhận server rồi invalidate để đồng bộ số chưa đọc; snapshot hydration giữ trạng thái ban đầu nhất quán khi cache client đã có dữ liệu. Badge tải qua HTTP khi mount/focus/tải lại và invalidation từ stream. Full feedback chưa có. GET adapters đọc request headers trước application error boundary để Next điều khiển prerender, không bắt nhầm tín hiệu framework thành lỗi ứng dụng.

[Replay contract](../src/features/notifications/server/replay-contract.ts) đọc tối đa 50 event từ cursor, chụp high watermark đã commit theo recipient rồi seek tăng dần tới watermark. Khi còn dữ liệu dùng cursor event cuối; khi hết trang tiến tới watermark, kể cả event không còn quyền xem. Event version 1 có ID/cursor/kind, createdAt và scope group/Job/submission. Cursor vượt store trả conflict để caller tải lại từ đầu. Endpoint SSE dùng lại contract này để drain durable store.

Role SQL predicates do groups/jobs công khai chỉ được gọi với actor lấy từ session; Inbox, HTTP notifications/mark-read và replay cùng kiểm tra assignment/role mới nhất ở DB. Query keys riêng của jobs/submissions/notifications là module thuần; app composition sở hữu invalidation theo stream và không đưa query keys nghiệp vụ vào shared.

## Đọc Matrix theo submission

[GET Matrix](../src/app/api/submissions/[submissionId]/matrix/route.ts) chuyển query frame/cursor tới [read service](../src/features/qc-matrix/server/read-service.ts). Service xác minh session và dùng transaction read-only repeatable-read; [public scope contract](../src/features/submissions/server/matrix-scope.ts) kiểm tra quyền Job/membership hiện tại, cursor thuộc submission, bounds Job và chỉ trả Track/ranges giao cửa sổ trong lượt gửi. Matrix không import repository/schema riêng của submissions; các FK dùng references công khai thuần.

[Schema Matrix](../src/features/qc-matrix/server/schema.ts) lưu `qc_cells` duy nhất theo submission/Track/frame với review, resolution và revision dương. `qc_cell_errors` lưu mã riêng, có composite FK bảo đảm đúng nhóm/cell/catalog. [Migration 0008](../drizzle/0008_yellow_retro_girl.sql) bổ sung bảng và indexes; Drizzle config liệt kê schema feature. Không tạo trước ô chưa QC. Kết quả lượt mới tách khỏi lượt cũ. T1.1 chưa triển khai liên kết gửi kiểm tra lại hoặc chuyển trạng thái feedback.

[API schemas](../src/features/qc-matrix/schemas.ts) giới hạn 200 frame × 50 Track, tối đa 32 mã/ô; response quá 2 MiB bị từ chối 413, không tự bỏ ô. Không có quyền ghi từ API này. Phạm vi frame bên trong Job nhưng ngoài ranges lượt gửi trả trang không có ô; frame ngoài Job bị từ chối. Catalog hiện được đọc qua API groups hiện có. API đọc theo submission này giữ contract riêng; UI Job có mutation revision/sửa lỗi qua API Job review. Full feedback chưa có; stream bàn giao không thay API Matrix.

## Dữ liệu demo local

[Seed demo](../scripts/seed-demo.mts) nhận email tài khoản đã có và chỉ chấp nhận DB local. Script dùng Better Auth tạo hai cộng tác viên demo với mật khẩu ngẫu nhiên không xuất ra, tạo nhóm nghiệp vụ riêng trong transaction có advisory lock và không thêm nhóm trùng khi chạy lại. Group/membership/catalog, 3 Job, 12 Track/24 ranges và 5 submission pending dùng cùng assignment, scope validation và transactional notification/activity contracts. Không thay tài khoản hiện có hoặc xóa dữ liệu; không seed feedback/Matrix giả vào màn hình chưa triển khai.

## Group → Task → Job và quản lý thành viên

Feature jobs sở hữu [bảng tasks/jobs](../src/features/jobs/server/schema.ts), [schema Task](../src/features/jobs/task-schemas.ts) và [service Task](../src/features/jobs/server/task-service.ts). Task thuộc Group, Job bắt buộc có `taskId`; composite FK `(groupId, taskId)` bảo đảm Task cùng Group. [Service tạo Job](../src/features/jobs/server/service.ts) kiểm tra Task trong transaction cùng bước khóa Group/assignment. [Migration 0009](../drizzle/0009_clean_lady_deathstrike.sql) thêm Task “Công việc hiện có” cho mỗi nhóm có Job cũ trước khi đặt `task_id` NOT NULL.

[API Task](../src/app/api/groups/[groupId]/tasks/route.ts) cung cấp GET/POST, dùng HTTP origin/JSON/size boundary hiện có. Owner tạo và xem mọi Task; thành viên chỉ đọc Task có Job được gán đúng role hiện tại. [Danh sách Job](../src/features/jobs/server/read-service.ts) trả `taskId`, chi tiết trả tên Task sau kiểm tra quyền Job. Task không thay đổi quyền Job/Track/submission hoặc bổ sung assignment cấp Task.

[Trang nhóm](../src/features/groups/components/group-page.tsx) chỉ chứa [Task và Job](../src/features/jobs/components/task/group-jobs.tsx), bố cục danh sách Task bên trái và Job của Task được chọn bên phải; màn hình nhỏ xếp dọc. Thêm Task và thêm Job/gán người mở trong dialog theo mẫu tạo nhóm, không đặt form thường trực trong danh sách. Đóng dialog hủy nháp; chọn Task đổi ngữ cảnh Job. Link quay về từ Job giữ `task` trên URL. Trạng thái tải/lỗi/rỗng lấy từ TanStack Query, không dùng fixture nghiệp vụ.

[Dialog thành viên](../src/features/groups/components/group-members-dialog.tsx) mở từ nút Thành viên nhóm ngay tại workspace; header và form thêm người cố định, chỉ danh sách thành viên cuộn; [URL thành viên cũ](../src/app/%28workspace%29/groups/[groupId]/members/page.tsx) kiểm tra session rồi chuyển về nhóm. [GET nhóm](../src/app/api/groups/[groupId]/route.ts) ghép DTO membership với [contract đọc Job](../src/features/jobs/server/read-service.ts), gắn Job theo membership kèm tên Task, vai trò và bounds frame; owner thấy toàn bộ, thành viên khác chỉ thấy Job được gán cho actor. Groups không import jobs. Thẻ thành viên có vai trò, Job/link và thông báo khóa; thành viên đã có `hasAssignments` không có thao tác đổi vai trò/loại/rời nhóm, server trả 409 nếu gọi trực tiếp. Người chưa có assignment được đổi vai trò bằng lựa chọn đơn; loại/rời nhóm có bước xác nhận. Owner dùng [bộ chọn thành viên chung](../src/features/groups/components/member-selection-fields.tsx) với form tạo nhóm ngay trong dialog. [Batch service](../src/features/groups/server/add-members-service.ts) xác minh owner dưới khóa Group, từ chối tài khoản trùng/không tồn tại hoặc hai vai trò và ghi toàn bộ danh sách trong một transaction. API thêm một thành viên vẫn được giữ.

## Số lượng trong form tạo Job

[Form schema](../src/features/jobs/schemas.ts) yêu cầu số nguyên dương cho số lượng object và frames; [hook tạo Job](../src/features/jobs/hooks/use-create-job.ts) gửi bounds 0…N−1 từ số lượng frames để giữ contract ranges hiện có. API tạo Job tiếp tục nhận bounds và kiểm tra objectCount nếu được truyền, giữ tương thích caller cũ. [Schema Job](../src/features/jobs/server/schema.ts) lưu object_count nullable, constraint dương; migration 0010 giữ null cho Job cũ chưa khai báo. Số lượng này quyết định dãy ID mặc định 1…objectCount trên bảng Job; Track hiện hữu được giữ lại. [DTO đọc](../src/features/jobs/server/read-service.ts) trả objectCount; trang Job hiển thị số lượng object, tổng frame và bounds đã nhập. [Chọn assignment](../src/features/jobs/components/forms/job-assignment-fields.tsx) dùng Select shared với Controller, lọc theo role và vô hiệu hóa khi đang tạo Job hoặc không có ứng viên. Quyền server vẫn được kiểm tra tại service.


## Điều hướng Job trong nhóm

[Route Job](../src/app/%28workspace%29/groups/[groupId]/jobs/[jobId]/page.tsx) kiểm tra session và Group/Job access trên server; client giữ snapshot hydration, Matrix và action theo phân công như mô tả ở phần workspace và action Job.


[URL cũ](../src/app/%28workspace%29/jobs/[jobId]/page.tsx) kiểm tra quyền đọc Job trên server rồi chuyển tiếp sang URL trong Group. Danh sách Task/Job, dialog thành viên và tạo Job đi thẳng tới URL mới; breadcrumb lượt gửi cũng trỏ về URL này. Breadcrumb Job hiển thị tên Group thật, Task và Job; link Task quay lại nhóm với query `task` để giữ ngữ cảnh.


## Tổ chức client feature Jobs

[Queries](../src/features/jobs/hooks/queries.ts) sở hữu đọc Task/Job/Track; [mutations](../src/features/jobs/hooks/mutations.ts) sở hữu POST và invalidate cache. [Hook tạo Job](../src/features/jobs/hooks/use-create-job.ts) và [tạo Task](../src/features/jobs/hooks/use-create-task.ts) ghép form/schema với mutation và callback/điều hướng. [Query keys](../src/features/jobs/const/query-keys.ts) và [cấu hình/chú giải Matrix](../src/features/jobs/const/job-matrix.ts) nằm trong `const/`, không import runtime server.

[Hook danh sách nhóm](../src/features/jobs/hooks/use-group-jobs.ts) giữ chọn Task/dialog và tải lại; [hook Task workspace](../src/features/jobs/hooks/use-task-workspace.ts) lập bảng tra Job theo Task và tên membership, tránh lọc lại danh sách cho từng Task. [Hook Matrix](../src/features/jobs/hooks/use-job-matrix.ts) giữ grid API, cursor, cửa sổ frame và chọn ID/ô; kết quả đọc/ghi qua hook API có quyền; [hook Job workspace](../src/features/jobs/hooks/use-job-workspace.ts) giữ snapshot hydration. Components chỉ ghép UI và chuyển sự kiện; [footer form](../src/features/jobs/components/forms/create-form-footer.tsx) và [vùng lỗi query](../src/shared/components/molecules/query-error.tsx) lần lượt thuộc jobs và shared. QueryError nhận lỗi unknown, tiêu đề/mô tả tùy chọn, callback/nhãn thử lại và trạng thái retrying; chỉ hiển thị thông báo HttpError đã chuẩn hóa hoặc thông báo an toàn mặc định, không đọc query/session. UI khai báo/danh sách Track cũ không còn consumer đã được gỡ; schema/service/API Track tiếp tục phục vụ Matrix và workflows hiện có.


## Action Job theo phân công và ngưỡng ID

[Migration 0011](../drizzle/0011_worried_warhawk.sql) thêm ngưỡng/revision Job và trạng thái/revision Track. [Migration 0012](../drizzle/0012_amused_infant_terrible.sql) lưu `readyRanges` (hoàn thành chờ gửi) và `sentRanges` (đã gửi) trên Track, backfill trạng thái cũ theo ranges thật. [Completion contract](../src/features/jobs/server/completion-contract.ts) nhận revision và tùy chọn ranges/trạng thái; không có ranges thì hoàn thành phần còn lại của toàn ID. Chỉ phần chưa gửi được đổi về chưa làm; frame phải nằm trong ranges tồn tại. Mỗi tập tiến độ tối đa 200 khoảng, chuẩn hóa mà không cấp phát từng frame.

[Workflow](../src/features/submissions/server/track-workflow.ts) khóa Job, gửi đúng readyRanges theo ngưỡng số ID có phần chờ gửi hoặc nút gửi sớm. Không cần mọi ID hoặc mọi frame của một ID hoàn thành. Gửi thành công gộp readyRanges vào sentRanges và xóa phần chờ trong cùng transaction; một ID có thể gửi các frame khác nhau qua nhiều lượt. Mỗi submission tối đa 200 ranges; batch nhiều ranges được chia nguyên tử. Retry không đổi tiến độ không thêm log/lượt mới; gửi sớm dùng idempotency key. Owner đặt ngưỡng qua [batch contract](../src/features/jobs/server/batch-contract.ts), kiểm tra workflow revision; việc đổi ngưỡng không gửi thay Annotator.

[Job review reader](../src/features/qc-matrix/server/job-read-service.ts) ghép [review scope jobs](../src/features/jobs/server/review-scope-contract.ts) với [submission contract](../src/features/submissions/server/track-review-contract.ts), đọc kết quả và catalog trong transaction read committed, tối đa 200 frame × 50 ID/2 MiB. [Writer](../src/features/qc-matrix/server/job-write-service.ts) kiểm tra assignment/role hiện tại, Track có sentRanges, lượt pending chứa chính frame, frame trong ranges gửi và mã trong catalog. QC ghi ô (kể cả chủ động không lỗi); Annotator chỉ chuyển open → fixed; QC chuyển fixed → verified. Fix/verify giữ mã lỗi, tăng revision; request lặp cùng trạng thái không thêm log. Revision cũ khác kết quả trả 409. Full feedback/resubmission chưa được triển khai; SSE chỉ nhận sự kiện bàn giao hiện có.

[Activity reader](../src/features/activity/server/read-service.ts) yêu cầu Job access, cursor thuộc Job, đọc tối đa 50 entries/trang theo timestamp/UUID gốc PostgreSQL. [Dialog lịch sử](../src/features/activity/components/job-activity-dialog.tsx) hiển thị người, thời điểm, ID/frame và thay đổi trước–sau; không xuất session. Các mutation ghi domain và activity nguyên tử; gửi QC ghi thêm durable notification trong cùng transaction.

[Hook Matrix](../src/features/jobs/hooks/use-job-matrix.ts) ghép [query/mutation QC](../src/features/qc-matrix/hooks/use-job-review.ts) với [mutation workflow](../src/features/jobs/hooks/workflow-mutations.ts). Grid dùng `readOnlyEdit` cho dữ liệu lưu, không đổi rowData trước khi API thành công; annotationState/role quyết định editor. Owner không thuộc cặp chỉ xem và cấu hình ngưỡng; người ngoài scope không truy cập. Query refetch sau mutation, khi nhận sự kiện bàn giao qua SSE và mỗi 10 giây khi Job mở. Việc ghi ô không phát event notification. Cột cuối giữ checkbox hoàn thành toàn ID và tóm tắt tiến độ; action gửi/sửa/xác nhận nằm trên toolbar. Annotator click hoặc Enter trên ô chưa gửi để đổi Chưa làm ↔ Hoàn thành, không mở dialog; ô đã gửi giữ nguyên và ô lỗi giữ action báo đã sửa.

## Feedback lỗi trên Job Matrix

[HTTP boundary](../src/shared/server/http.ts) trả `error` đã làm sạch; lỗi nghiệp vụ có code/context tùy chọn qua [RequestError](../src/shared/server/errors.ts), không xuất context cho 500. [HTTP client](../src/shared/lib/http-client.ts) giữ status/code/details trong HttpError, vẫn tương thích Error.message. [Overlap validation](../src/features/submissions/server/validation.ts) trả `PENDING_OVERLAP` với ID, khoảng giao frame thực tế và submission trong đúng Job; truy vấn/quyền và quy tắc từ chối overlap không thay đổi.

[Feedback parser](../src/features/jobs/job-action-feedback.ts) validate context trước khi tạo link lượt chờ QC, phân biệt xung đột, thiếu quyền, hết session và kết quả lưu chưa xác định do mạng/server. [Hook feedback](../src/features/jobs/hooks/use-job-matrix-feedback.ts) chỉ hiển thị trạng thái mutation gần nhất; đóng thông báo reset feedback của cả workflow/ô. [Alert](../src/features/jobs/components/matrix/actions/job-matrix-feedback.tsx) thay vùng action dưới bảng trong lúc có lỗi để không bị giấu cuối vùng cuộn hoặc đi cùng thông báo thành công cũ. Đóng lỗi trả lại controls; ô và tóm tắt tiến độ đọc trạng thái server sau rollback. Lỗi đọc query dùng Alert/thử lại và không hiển thị controls dựa trên dữ liệu cũ.


## ID mặc định theo objectCount

[Contract đọc vùng Job](../src/features/jobs/server/review-scope-contract.ts) kiểm tra quyền, bounds và cursor rồi khóa Job khi có objectCount. [Chuẩn bị trang](../src/features/jobs/server/object-page.ts) khởi tạo tối đa trackLimit + 1 ID còn thiếu bằng insert-on-conflict và ranges toàn Job trong cùng transaction. GET review có thể ghi dữ liệu mặc định; không tự Done hoặc gửi QC. Transaction dùng read committed với Job lock để đọc đồng thời không tạo trùng; ID/ranges và kết quả cũ không bị ghi đè. Thứ tự trang là số tự nhiên rồi tên Track cũ không phải số; cursor vẫn là UUID thuộc Job. Job không có objectCount giữ Track khai báo thủ công. Không cấp phát toàn bộ số lượng object ngay khi tạo Job.

[Cột hoàn thành](../src/features/jobs/components/matrix/job-completion-column.tsx) thuộc jobs, truyền qua trailingColumns của MatrixGrid; grid không import jobs. Annotator có checkbox chọn tất cả frame trong ranges của ID; checked khi readyRanges + sentRanges phủ hết ranges; chỉ khóa hoàn thành nếu đã gửi hết và không còn readyRanges. Bỏ tích gửi state=draft với đúng readyRanges, giữ nguyên sentRanges; không rút submission. Click/Enter từng ô trước khi gửi vẫn hoàn tác được sau chọn tất cả. Cột đọc số frame readyRanges/sentRanges đã lưu; owner/QC chỉ xem. Toolbar ghép tools cấu hình ngưỡng/lịch sử, sửa/xác nhận ô bằng nút icon có tooltip/aria-label; gửi sớm dùng nút primary Send kèm chữ Gửi QC và số ID đã Done. Summary và tải thêm nằm trong header; chỉ feedback lỗi nằm phía trên grid; pending đổi nhãn trong cột Hoàn thành hoặc spinner trong nút, không thêm dòng trạng thái làm thay đổi chiều cao grid; không hiển thị thông báo lưu thành công. Grid là phần tử cuối trong panel Matrix. Không còn Select ID hoặc thông báo đã tải hết ID.


## Cuộn tải thêm và virtual hóa bảng Job

[Hook review](../src/features/qc-matrix/hooks/use-job-review.ts) dùng TanStack useInfiniteQuery theo Job/vùng frame, tải từng cursor 50 ID và truyền AbortSignal xuống fetch. [Model Job](../src/features/jobs/hooks/use-job-matrix.ts) hợp nhất các trang bằng UUID Track và cặp Track/frame, giữ metadata trang cuối; [merge](../src/features/jobs/job-matrix-rows.ts) không sửa dữ liệu query gốc. Polling 10 giây và invalidation sau mutation cập nhật các trang đã tải; không tải trước toàn bộ Job.

[Hook viewport](../src/features/qc-matrix/hooks/use-matrix-load-more.ts) yêu cầu trang tiếp khi còn khoảng 8 hàng đến cuối vùng đã tải, kiểm tra lại khi model/viewport/kích thước thay đổi hoặc editor đóng. Query ngăn fetch khi đang tải/lưu, hết cursor hoặc lỗi tải thêm; cancelRefetch:false tránh hủy/refetch trùng. Các trang cũ vẫn hiện khi tải thêm thất bại, có trạng thái và nút thử lại. Đổi frame dùng query/vùng riêng; cửa sổ cũ giữ trong query cache theo vòng đời mặc định.

MatrixGrid giữ chiều cao cố định, client row model, rowBuffer 5 và bật row/column virtualization. DOM chỉ chứa vùng hiển thị cộng buffer và các cột ghim, không render toàn bộ ID/frame; dữ liệu các trang đã tải vẫn nằm trong query cache/bộ nhớ. Toolbar hiển thị số ID đã tải, không có nút chuyển trang ID; điều hướng vùng frame vẫn giữ.

## Theme giao diện

[Providers](../src/shared/providers/query-provider.tsx) bọc QueryClient bằng `next-themes` với `attribute="class"`, `defaultTheme="system"` và `enableSystem`. Script thư viện cập nhật class/color-scheme trước paint; [root layout](../src/app/layout.tsx) chỉ suppress hydration trên html. Mặc định theo thiết bị và tự đổi khi thiết bị đổi; lựa chọn thủ công được lưu trong localStorage key `theme` và đồng bộ giữa các tab.

[ThemeSwitcher](../src/shared/components/molecules/theme-switcher.tsx) ở topbar dùng trigger icon và popover shadcn, ba lựa chọn có icon/dấu chọn, nhãn truy cập và trạng thái pressed. Tokens shadcn trong [globals.css](../src/app/globals.css) cung cấp palette dark, override thương hiệu sáng chỉ áp dụng khi html không có `.dark`. AG Grid dùng CSS variables để đổi màu cùng editor/legend portalled mà không khởi tạo lại grid.


## Thêm ID và tiến độ Annotation

[Dialog thêm ID](../src/features/jobs/components/matrix/actions/job-add-track.tsx) gọi API Track hiện có, chỉ hiện cho Annotator được gán. [Track service](../src/features/jobs/server/track-service.ts) khóa Job, xác minh ranges và uniqueness, ghi log cùng transaction; với Job có objectCount, ID số vượt số lượng phải là ID kế tiếp và tăng objectCount nguyên tử. Track mới bắt đầu chưa làm. ID trong phần cấp phát lười còn thiếu vẫn khai báo được qua API để giữ khả năng đặt ranges thật trước khi đọc trang.

[Hook đổi trạng thái ô](../src/features/jobs/hooks/use-annotation-cell-toggle.ts) xếp hàng các lần click/Enter, đọc revision mới nhất trong cache trước mỗi mutation completion một frame. Chưa làm chuyển thành Hoàn thành; Hoàn thành chưa gửi chuyển về Chưa làm; frame đã gửi không đổi. Lỗi dừng hàng đợi và dùng feedback mutation hiện có; unmount bỏ thao tác chưa chạy, mutation đã gửi vẫn hoàn tất theo server. Matrix phân biệt `· Chưa làm`, `✓ Hoàn thành chờ gửi`, `○ Chưa QC`; kết quả QC/sửa/xác nhận vẫn giữ ký hiệu riêng. [Contract lượt gửi theo Track](../src/features/submissions/server/track-review-contract.ts) đọc nhiều lượt để không che kết quả cũ khi ID gửi thêm frame; mutation tìm lượt pending chứa chính frame. Quyền QC tiếp tục kiểm tra phía server, không suy từ màu/ký hiệu hoặc editor.


[Toolbar action groups](../src/features/jobs/components/matrix/toolbar/job-matrix-action-groups.tsx) khai báo mảng nhóm điều hướng, công cụ bảng và thao tác nghiệp vụ. [Toolbar](../src/features/jobs/components/matrix/toolbar/job-matrix-toolbar.tsx) lọc theo quyền/trạng thái rồi render nhóm/action bằng map với key ổn định; mỗi nhóm có accessible name. Workflow action dùng mảng cấu hình sửa/xác nhận/gửi, đặt gửi cuối cùng. Các dialog/popover tiếp tục sở hữu state/form riêng.



API completion tiếp tục hỗ trợ callers cũ với ranges theo contract, nhưng UI Job ghi từng frame được bấm hoặc toàn ID khi chủ động tích checkbox chọn tất cả; các frame xen kẽ khác không tự hoàn thành hoặc gửi QC. `track.presence.updated` còn trong schema/nhãn activity để đọc log cũ; không có UI/API chỉnh phạm vi.


## Mẫu hàng đợi độc lập

[Submissions prototype](../src/features/submissions/prototype/prototype-page.tsx) chứa UI và fixture riêng cho hàng đợi theo Job, không được import bởi Inbox, notifications hoặc shared. [Harness xem mẫu](../scripts/work-queue-prototype.mts) tạo adapter `/work-queue-prototype` tạm trong lần chạy rõ ràng, từ chối ghi đè route sẵn có và gỡ adapter khi process kết thúc/SIGINT/SIGTERM. Mẫu dùng state trong bộ nhớ, không gọi API, không ghi DB và không thể hiện quyền server. Build thông thường không có route này. Inbox sản phẩm dùng reader tổng hợp hàng đợi riêng; fixture không được dùng làm dữ liệu sản phẩm.


## Hàng đợi công việc theo Job

[App orchestration](../src/app/work-queue.ts) ghép contract SQL tổng hợp của [qc-matrix](../src/features/qc-matrix/server/work-queue-contract.ts) vào [reader submissions](../src/features/submissions/server/work-queue-service.ts); [jobs contract](../src/features/jobs/server/work-queue-contract.ts) sở hữu assignment, presence và thứ tự Track. Không deep-import schema riêng giữa các feature để tổng hợp và không tạo vòng phụ thuộc service submissions ↔ qc-matrix.

`GET /api/work-queue` lấy actor từ session, giới hạn 50 Job/trang, tìm theo tên Job/Task/nhóm và lọc nhóm/Task/Job. Chỉ cặp được gán với role hiện tại thấy việc cá nhân; owner không thuộc cặp không có Job ở đây. Hợp các submission ranges pending với presence và Track có phần đã gửi; PostgreSQL int8range/multirange đếm phạm vi, trừ ô reviewed, cộng fixed có lỗi cho QC và đếm open có lỗi cho Annotator. Không tạo toàn bộ object × frame hoặc coi ô thiếu bản ghi là đã QC. Các ô ngoài scope gửi/presence không tạo việc. Hết việc chỉ làm Job rời bộ lọc; submission/status và mã lỗi không đổi.

Reader dùng transaction repeatable read/read only cho tổng và trang. `totals` tính trước cursor cho từng bộ lọc, action là hợp Job phân biệt, không lấy từ số dòng trang hiện tại. Seek cursor thời gian UTC có microsecond và UUID được validate; xếp theo lượt gửi đầu tiên và ghi nhãn đúng nghĩa, không khẳng định là thời điểm chờ sửa. [UI Inbox](../src/features/submissions/components/inbox-page.tsx) dùng TanStack infinite query có user/filter trong key, giữ trang cũ khi tải thêm lỗi; [badge sidebar](../src/features/submissions/components/work-queue-badge.tsx) nhận cùng tổng server. Lịch sử Job mở theo trang qua API submissions hiện hữu. Hàng đợi refetch 30 giây khi hiển thị, khi focus và sau mutation/SSE; badge sidebar không tự polling nền.

[Điểm đến Matrix](../src/app/job-work-target.ts) kiểm tra quyền server lại khi nhận `work=qc|fix` hoặc `submission=UUID`, từ chối submission thuộc Job khác và tự lấy Track/frame/cursor tiền nhiệm. URL không mang quyền ghi hoặc scope được tin sẵn. Matrix bắt đầu tại cửa sổ frame/Track tương ứng, vẫn kiểm tra mọi mutation ở server.

## Transport thông báo và desktop

[Listener](../src/features/notifications/server/listener.ts) là singleton theo process/globalThis, dùng một pg Client chuyên dụng với application_name `framerelay-notifications`, connect/query timeout 5 giây, reconnect 0,5–30 giây. Payload NOTIFY chỉ được nhận nếu là UUID rồi dùng như tín hiệu wake; không tin nội dung để cấp quyền. Tối đa 128 subscription/process và 8/tài khoản/process. Không còn subscriber thì đóng client và retry timer.

[Endpoint SSE](../src/app/api/notifications/stream/route.ts) chạy Node mặc định của Next, không khai báo segment runtime không tương thích Cache Components. [Stream session](../src/features/notifications/server/stream.ts) subscribe trước baseline/replay, buffer 16 KiB và đóng client chậm, heartbeat/drain 15 giây, cleanup AbortSignal/cancel. Replay kiểm tra session/recipient/membership mỗi lần đọc; session bị thu hồi kết thúc stream. Khi listener lỗi, stream gửi unavailable và đóng để client reconnect tải bù. Baseline tải đầu không replay lịch sử thành popup; ready làm client tải lại chuông qua HTTP. Counter commit order và cursor store vẫn là nguồn phục hồi.

[Client stream](../src/features/notifications/notification-stream-client.ts) validate JSON event, dedup cursor, reconnect/backoff 1–30 giây và watchdog 45 giây. [App runtime controller](../src/app/notification-runtime-controller.ts) kiểm tra tài khoản qua Better Auth trước xử lý event, định kỳ/focus; đổi tài khoản đóng stream/popup, xóa cache và refresh session composition. Nó invalidate notifications, work queue, submission và Job; transport không chứa luật xác định công việc.

[Settings](../src/features/notifications/components/browser-notification-settings.tsx) ở `/notifications` chỉ xin quyền khi bấm, có bật/tắt theo user/trình duyệt và gửi thử. [Coordinator](../src/features/notifications/desktop-coordinator.ts) gom cùng Job 3 giây, chọn một presenter mỗi đợt bằng Web Locks, chia sẻ focus/Job qua BroadcastChannel và giữ ID đã trình bày tối đa 512/5 phút. Mỗi tab giữ tối đa 100 Job × 100 event pending; presence tối đa 128 tab và hết hạn sau 6 giây. Các tab vẫn có SSE riêng; tab khác có thể trình bày nếu một tab đóng. Tab đang focus đúng Job chặn popup, nhưng dữ liệu vẫn tải lại. [Delivery](../src/features/notifications/browser-delivery.ts) kiểm tra recipient/session lại trước hiển thị/click; giữ tối đa 20 popup được theo dõi và đóng chúng khi runtime kết thúc. Đóng popup không mark-read; click mới mark-read và mở Matrix hoặc lịch sử scope Job tại `/inbox?jobId=…&history=1` khi gom nhiều lượt. Lịch sử được kiểm tra quyền server và vẫn mở được khi Job đã hết việc.

Notifications API desktop cần secure context, Notifications/Web Locks/BroadcastChannel và tab còn chạy. Không có service worker hoặc Web Push; không bảo đảm popup hệ điều hành exactly-once, sau đóng tab, khi máy ngủ hoặc tab bị đình chỉ. Chuông/history vẫn lấy từ durable DB độc lập tùy chọn desktop.

## Ghi chú ID và tổng tiến độ annotation

[Schema jobs](../src/features/jobs/server/schema.ts) sở hữu `job_track_notes`, khóa `(track_id, role)`, nội dung tối đa 1000 ký tự và revision độc lập; [migration 0013](../drizzle/0013_track_notes.sql) chỉ thêm bảng, FK cascade theo Track. [Service ghi chú](../src/features/jobs/server/track-note-service.ts) xác thực session, khóa Job và kiểm tra assignment/role cùng Track thuộc Job; owner không được sửa thay cặp. Retry cùng nội dung không thêm log; revision cũ khác nội dung trả 409. Nội dung và activity `track.note.updated` lưu cùng transaction, không phát notification.

[Contract ghi chú](../src/features/jobs/server/track-notes-contract.ts) kiểm tra quyền và trả tối đa 100 ghi chú của 50 ID trong trang; reader QC Matrix ghép vào response có Zod/payload bound hiện hữu. [Cột ghi chú](../src/features/jobs/components/matrix/job-note-columns.tsx) nằm sau frame và trước Hoàn thành, ghim phải từ viewport 1440px và bỏ ghim dưới ngưỡng này; dùng snapshot/ref để giữ cột ổn định và chỉ refresh cột ghi chú. Mỗi ô là textarea, phần không thuộc vai trò chỉ đọc; Enter xuống dòng. [Store tự lưu](../src/features/jobs/track-note-autosave.ts) giữ nháp theo Track/vai trò độc lập với renderer, debounce 700ms và flush khi blur/unmount, tuần tự request trong từng ô nhưng cho các ô khác lưu độc lập. Không hiển thị trạng thái chờ/đang lưu hoặc nút lưu/hủy. Writer trả revision đã commit, kể cả retry cùng nội dung; hook bind Job vào từng request và refetch query/activity. Lỗi giữ nháp, dừng tự gửi, chỉ hiện phục hồi khi lỗi/conflict. Các trang được hợp theo Track/vai trò khi cuộn.

[MatrixGrid](../src/features/qc-matrix/components/matrix-grid.tsx) cho kéo rộng mọi cột, kể cả Hoàn thành. Các cột dùng initialWidth/initialFlex để refetch hoặc đổi quyền thao tác không đặt lại kích thước người dùng đã chọn. [ID renderer](../src/features/qc-matrix/components/matrix-track-cell.tsx) có separator ở mép dưới để kéo cao hàng bằng pointer hoặc ArrowUp/Down; Home/nhấp đúp trở về chiều cao nội dung. [Hook kích thước](../src/features/qc-matrix/hooks/use-matrix-row-sizing.ts) giữ map theo ID trong instance grid, ưu tiên chiều cao người dùng chọn qua refetch/cuộn và reset theo cột; không lưu DB. Job cung cấp phép ước lượng chiều cao ban đầu theo ghi chú/chiều rộng cột, tối đa 132px. Bỏ autoHeight ghi chú để nó không ghi đè chiều cao kéo; nội dung quá cao cuộn trong textarea.

[Tổng annotation](../src/features/jobs/server/annotation-summary.ts) dùng `int8range`/multirange kiểm tra presence được phủ bởi hợp readyRanges/sentRanges, không liệt kê từng frame hoặc suy toàn ID hoàn thành từ annotationState. Tổng cộng ID mặc định chưa khởi tạo và Track legacy, độc lập cursor/vùng frame. [Progress](../src/features/jobs/components/workspace/job-annotation-progress.tsx) hiển thị nút số ID hoàn thành/tổng và phần trăm ở bên phải header Job, xuống hàng trên màn hình hẹp; bấm mở popover số ID/phần trăm đã hoàn thành và còn lại, dùng màu trung tính; ID đã gửi vẫn được tính khi phủ đủ presence. Nút owner có chữ Cấu hình batch, ngưỡng và số ID có frame chờ gửi hiện cho mọi người được xem. Gửi sớm là action toàn Job, không phụ thuộc hàng đang chọn.


Job workspace sở hữu một instance `useJobMatrix` trong content đã tải Job, truyền model xuống Matrix và summary vào slot actions của PageHeader. Tiến độ nằm bên phải tên Job trên desktop, xuống hàng trên màn hình hẹp; toolbar chỉ còn thông tin vùng/batch và actions. Không tạo query hoặc state đồng bộ tiến độ riêng.
