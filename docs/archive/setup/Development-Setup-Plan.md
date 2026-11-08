# FrameRelay — Kế hoạch thiết lập môi trường phát triển

> Hồ sơ lịch sử: cây thư mục, đường dẫn dạng văn bản và giả định bên dưới phản ánh thời điểm setup. Tra cứu vị trí tài liệu hiện hành tại [chỉ mục](../../README.md), hệ thống đang có tại [kiến trúc](../../ARCHITECTURE.md).

Ngày: 09/11/2026. Trạng thái: đã thực thi setup; xem [báo cáo nghiệm thu](setup-report.md). Các mục hiện trạng bên dưới là baseline trước triển khai.

## Mục tiêu

Thiết lập quy tắc làm việc cho agents → cài skills cần thiết → khởi tạo Next.js → xác nhận nền tảng chạy local. Giữ nguyên stack trong `Technology-Stack.md`; chưa triển khai toàn bộ MVP trong đợt setup này.

## Hiện trạng và giả định

- Workspace có `MVP-Requirements.md`, `Technology-Stack.md`, các HTML/ảnh mẫu Stitch và `DESIGN.md`.
- Chưa có Git repository, package manifest, lockfile hoặc cấu hình agents cấp dự án.
- Ưu tiên yêu cầu MVP và stack đã chốt. Stitch chỉ là nguồn cảm hứng tùy chọn; không cần audit, tái dựng hay bám sát mẫu. Thiết kế giao diện theo nhu cầu FrameRelay.
- Đề xuất dùng pnpm và một ứng dụng ở root repository, không cần monorepo.
- Chọn phiên bản Node LTS, pnpm, Next.js, React và PostgreSQL tương thích khi thực thi; ghi phiên bản cụ thể và khóa dependencies/images.
- Chưa khởi chạy workers hoặc scaffold app. Chỉ cài riêng `ui-ux-pro-max` theo yêu cầu bổ sung; các skills còn lại nằm trong kế hoạch.

## Giai đoạn 1 — Chuẩn hóa repository và hướng dẫn chung

**Thực hiện**

1. Kiểm tra Node, package manager, Docker/Compose và cơ chế chạy sub-agents của công cụ đang dùng.
2. Khởi tạo Git, `.gitignore`, lưu baseline tài liệu và thiết kế hiện có.
3. Tạo `AGENTS.md`: nguồn yêu cầu, stack, phạm vi MVP, cấu trúc code, quyền sở hữu file, quy trình kiểm tra và bàn giao.
4. Tạo `docs/decisions.md` để ghi quyết định kỹ thuật và danh sách nghiệp vụ chưa chốt.
5. Định nghĩa mẫu task: mục tiêu, đầu vào, file được sửa, dependency, acceptance criteria và báo cáo kết quả.

**Quy tắc chung**

- Agent không tự bổ sung cloud service, ORM khác, backend riêng hoặc tính năng ngoài MVP.
- Một file có một người chịu trách nhiệm sửa tại một thời điểm. Điều phối viên quản lý package manifest, lockfile và cấu hình chung.
- Tách server/client; kiểm tra quyền ở server; secret không vào Git hoặc bundle client.
- Bàn giao phải nêu file thay đổi, kiểm tra đã chạy, kết quả và vấn đề còn lại.

**Nghiệm thu:** baseline được lưu trong Git; hướng dẫn đủ rõ để giao một task độc lập mà không phải diễn giải lại dự án.

## Giai đoạn 2 — Thiết lập sub-agents

Đề xuất một điều phối viên và ba vai trò chuyên trách. Đây là vai trò công việc; cấu hình thực thi phải theo runtime thực tế, không mặc định một thư mục Markdown sẽ tự đăng ký agent.

| Vai trò | Trách nhiệm | Phạm vi chính |
| --- | --- | --- |
| Lead / Integrator | Phân rã task, chốt contract, quản lý dependency, tích hợp và nghiệm thu | Cấu hình chung, hướng dẫn, quyết định kiến trúc |
| Frontend / Matrix | Thiết kế UI/UX, design tokens, app shell, shadcn/ui, form, TanStack Query, AG Grid Community | `src/components`, UI trong `src/features` |
| Backend / Data | Drizzle, Better Auth, validation, authorization, transactions, SSE | `src/server`, server entry points được giao |
| QA / Reviewer | Review chéo, Vitest, integration tests, Playwright, xác minh hồi quy | `tests` và báo cáo review |

**Cách vận hành**

1. Lead chốt contract và tách file trước khi giao task.
2. Chỉ chạy đồng thời các việc độc lập; giới hạn ban đầu hai implementers, QA tham gia theo nhu cầu và số slot runtime.
3. Scaffold, dependency và migrations có thứ tự tích hợp rõ ràng; tránh nhiều agents cùng thay lockfile hoặc migration chain.
4. Frontend có thể dùng fixture có contract trong lúc backend triển khai; bỏ fixture khỏi đường chạy thật khi tích hợp.
5. Review → sửa lỗi → chạy checks → tích hợp. Task phụ thuộc chỉ bắt đầu khi đầu vào đạt yêu cầu.
6. Nếu dùng checkout riêng, tích hợp tuần tự và chạy lại checks trên kết quả đã gộp. Không cần worker chạy thường trực.

**Deliverables:** mô tả vai trò tại `docs/agents/`, cấu hình chạy được theo runtime, một task thử nhỏ để xác nhận agent nhận đúng ngữ cảnh và bàn giao được kết quả.

**Nghiệm thu:** agent thực sự được runtime gọi và trả kết quả; không chỉ có tài liệu mô tả vai trò.

## Giai đoạn 3 — Bộ skills đã tinh gọn

Đánh giá lại ngày 09/11/2026 theo yêu cầu giảm số lượng. Mục này thay thế toàn bộ danh sách đề xuất trước đây. Hiện chỉ có `ui-ux-pro-max` được cài trong dự án. Bộ mục tiêu gồm **4 skills**, cài thêm theo thời điểm sử dụng, không cài tất cả ngay khi chưa có mã nguồn.

Tiêu chí chọn: đúng stack và công việc sắp làm; bổ sung kiến thức khác biệt; nguồn có thể kiểm tra; ít xung đột với quy tắc dự án; lợi ích đủ lớn so với chi phí bảo trì. Số installs/stars chỉ là thông tin phụ.

### Giữ và nên cài

| Skill | Quyết định | Thời điểm | Lý do |
| --- | --- | --- | --- |
| `ui-ux-pro-max` | Giữ bản đã cài | Thiết kế UI và app shell | Đã có UX, design system, responsive và hướng dẫn React/Next.js/shadcn; đủ làm skill thiết kế chính |
| `vercel-react-best-practices` | Nên cài thêm | Khi bắt đầu Next.js | Chuyên sâu React rendering, fetching, bundle và server/client performance, bổ sung cho skill thiết kế |
| `better-auth-best-practices` | Nên cài thêm | Khi tích hợp đăng nhập/session | Nguồn Better Auth chính thức, đúng thư viện và Drizzle adapter đã chọn; giúp tránh sai cấu hình session |
| `supabase-postgres-best-practices` | Nên cài thêm | Khi thiết kế schema và truy vấn | Nguồn Supabase chính thức, hướng dẫn Postgres ở nhiều môi trường: indexes, connections, concurrency và locking; phù hợp Matrix và backend realtime |

Nguồn: [React skill](https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices), [Better Auth skill](https://github.com/better-auth/skills/tree/main/better-auth/best-practices), [Postgres skill](https://github.com/supabase/agent-skills/tree/main/skills/supabase-postgres-best-practices).

Lệnh dự kiến khi tới mốc tương ứng, kiểm tra cài theo project và chọn revision trước khi thực hiện:

```bash
npx skills add vercel-labs/agent-skills --skill vercel-react-best-practices
npx skills add better-auth/skills --skill better-auth-best-practices
npx skills add supabase/agent-skills --skill supabase-postgres-best-practices
```

### Chưa nên cài

| Skill/nhóm | Quyết định | Lý do và điều kiện xem xét lại |
| --- | --- | --- |
| `frontend-design` | Bỏ khỏi đợt setup | Trùng đáng kể phần định hướng hình thức với `ui-ux-pro-max`; chỉ xem lại nếu kết quả UI vẫn thiếu chất lượng sau các vòng review |
| `web-design-guidelines` | Bỏ khỏi đợt setup | Review UX/accessibility đã có trong skill hiện tại và checklist nghiệm thu; chưa cần thêm nguồn hướng dẫn song song |
| `shadcn` | Hoãn | Hữu ích cho component API/presets, nhưng chưa có app hoặc components.json; bắt đầu bằng tài liệu chính thức, thêm nếu có lỗi sử dụng component lặp lại |
| `vercel-composition-patterns` | Hoãn | Chưa có component phức tạp cần refactor; chỉ xem lại khi thiết kế API component thực sự trở thành vấn đề |
| Skill Next.js bổ sung | Hoãn | Chưa khóa phiên bản; ưu tiên tài liệu framework đúng phiên bản và React skill đã chọn |
| `websocket-engineer` | Không cài trong kiến trúc hiện tại | Stack đang là SSE + LISTEN/NOTIFY. Skill thiên về WebSocket/Socket.IO và có ví dụ Redis/JWT; không phù hợp làm mặc định cho MVP. Chỉ đánh giá lại khi có quyết định đổi transport |
| Skill Drizzle bên thứ ba | Hoãn | Chưa chọn được nguồn đủ phù hợp để thay tài liệu Drizzle chính thức đúng phiên bản; không cài chỉ vì tên khớp stack |
| Skills backend tổng quát, NestJS/Express, Redis, Supabase Realtime | Không đưa vào setup hiện tại | Không giải quyết khoảng trống cụ thể hoặc không thuộc stack đã chọn |
| `framerelay-domain`, `framerelay-testing`, `framerelay-backend`, `framerelay-realtime` | Chưa tạo thành skills | Quy tắc hiện chỉ áp dụng một dự án và còn thay đổi; ghi vào AGENTS.md/tài liệu chuyên đề để tránh nhiều bản hướng dẫn trùng nhau |

Đây là quyết định về độ phù hợp ở giai đoạn hiện tại, không phải kết luận các skills bị hoãn có chất lượng thấp.

### Quy tắc áp dụng và tài liệu dự án

- Chỉ nạp skill liên quan tới task. Giữ TanStack Query dù ví dụ React skill có dùng SWR; giữ PostgreSQL local dù skill có tên Supabase; dùng SQL migrations được quản lý trong Git.
- Tài liệu thư viện phải khớp phiên bản lockfile. Skills không tự cho phép bổ sung dependency, transport hoặc workflow mới.
- `AGENTS.md` chỉ dẫn ngắn và trỏ tới nguồn duy nhất: MVP-Requirements.md, Technology-Stack.md, `docs/design-system.md`, `docs/backend.md`, `docs/realtime.md`, `docs/testing.md`.
- Các tài liệu chuyên đề được viết khi bắt đầu phần việc tương ứng. Chỉ tách thành skill nếu quy trình đã ổn định, lặp lại nhiều và việc đóng gói mang lại lợi ích rõ ràng.
- Trước app shell, xây design tokens và trạng thái UI trong `docs/design-system.md`: màu semantic, font có tiếng Việt, spacing, density, keyboard/focus, loading/empty/error. Stitch là tham khảo tùy chọn.
- Kiểm tra UI trên desktop/laptop và màn hình hẹp, zoom, chữ dài, keyboard và contrast; Matrix được cuộn ngang trong vùng bảng khi cần.

**Deliverables:** registry tại `docs/skills.md` phản ánh đúng bản thực sự đã cài, nguồn/revision và smoke checks; bổ sung skill theo mốc thực hiện.

**Nghiệm thu:** một skill thiết kế chính; bộ mục tiêu 4 skills có vai trò phân biệt; không tạo thêm skill trước khi có nhu cầu cụ thể. Lượt rà soát này không cài hoặc gỡ skill nào.

## Realtime — giữ trọng tâm bằng contract và kiểm thử

Realtime vẫn là ưu tiên BE. Chưa cài skill socket không làm giảm phạm vi kiểm tra realtime: đưa các quy tắc sau vào `docs/realtime.md` khi bắt đầu triển khai, kiểm chứng bằng tests thực tế.

- Stack hiện tại: SSE + HTTP mutations + PostgreSQL LISTEN/NOTIFY. Nếu cần presence hoặc thông điệp hai chiều liên tục, đánh giá transport và ghi quyết định trước khi đổi stack.
- Lưu notification cùng transaction nghiệp vụ; phát tín hiệu sau commit; DB là nguồn tải bù sự kiện bị lỡ.
- Listener PostgreSQL chuyên dụng theo process, reconnect/resubscribe; không tạo một listener DB cho mỗi browser.
- Xác thực stream và người nhận ở server; xử lý logout/session hết hạn/thay đổi membership.
- Heartbeat, AbortSignal, cleanup, giới hạn connections và buffers cho client chậm.
- Event ID, version payload, dedup và tải bù khi reconnect; xử lý khoảng trống giữa fetch và subscribe.
- TanStack Query invalidation theo phạm vi; sự kiện MVP theo Send to QC/Send feedback.
- Revision chống ghi đè và idempotency chống retry trùng ở service/database layer.
- Tests hai tài khoản và tách nhóm; mất mạng/kết nối lại; restart app/DB listener; retry; hai người sửa cùng revision; client chậm/ngắt tab.
- Chọn mục tiêu số kết nối/tần suất sự kiện từ nhu cầu thực tế rồi đo; không cam kết tải chỉ dựa vào việc có skill.

## Giai đoạn 4 — Khởi tạo Next.js

**Thực hiện theo thứ tự**

1. Kiểm tra tương thích và chọn phiên bản cụ thể cho toolchain, framework, dependencies.
2. Scaffold App Router + TypeScript strict + Tailwind + ESLint, `src/`, alias `@/*`, dùng pnpm.
3. Vì root đã có tài liệu, tạo scaffold trong thư mục tạm rồi chuyển có chọn lọc vào root; giữ nguyên tài liệu và assets hiện có. Hợp nhất hướng dẫn agent do scaffold sinh nếu có.
4. Khởi tạo shadcn/ui; áp dụng tokens từ `docs/design-system.md` được xây cho FrameRelay bằng các skills thiết kế. Đóng gói font/icon local, tránh phụ thuộc CDN khi vận hành.
5. Tạo app shell tối thiểu, trang khởi đầu và các trạng thái loading/error; chưa dựng toàn bộ màn hình nghiệp vụ.
6. Cài dependencies theo stack: AG Grid Community, Drizzle/pg, Better Auth, React Hook Form/Zod và TanStack Query. Tạo ranh giới module và providers tối thiểu, chưa tự thiết kế schema nghiệp vụ đầy đủ.
7. Tạo `.env.example`, kiểm tra biến môi trường phía server, bảo vệ server-only modules.
8. Thiết lập Vitest và Playwright, scripts `lint`, `typecheck`, `test`, `test:e2e`, `build`, `dev`, cùng hướng dẫn chạy trong README.

Cấu trúc đề xuất:

```text
src/
  app/                 # Routes, layouts, Server Actions, Route Handlers
  components/ui/       # shadcn/ui
  components/layout/   # App shell
  features/            # groups, projects, submissions, matrix, inbox
  server/
    db/
    auth/
    services/
    realtime/
  lib/                 # Shared helpers và contracts
tests/
  integration/
  e2e/
docs/
  agents/
  decisions.md
  skills.md
```

Chỉ tạo module khi có nội dung cần dùng; cây trên là ranh giới tổ chức, không yêu cầu tạo hàng loạt file rỗng.

**Nghiệm thu:** dev server mở được app shell; lint, typecheck và production build qua; Playwright mở được trang; không có hydration error hoặc gọi CDN lúc chạy. Tests nghiệp vụ bổ sung theo tính năng, không tạo tests chỉ để kiểm tra scaffolding.

## Giai đoạn 5 — Xác nhận nền tảng Docker/local

1. Tạo Dockerfile multi-stage và Compose với hai services thường trực `app`, `db`.
2. Khóa image tags; dùng PostgreSQL named volume, healthcheck, chỉ publish app trên localhost.
3. Tạo đường chạy migration một lần trước app; xác nhận kết nối bằng schema hạ tầng tối thiểu, chưa chốt domain schema.
4. Tách database kiểm thử khỏi database phát triển.
5. Xác nhận app chạy từ production image, database giữ dữ liệu kiểm chứng qua recreate container và không cần Internet sau khi đã tải/build đầy đủ.
6. Ghi lệnh khởi động, migration, backup/restore và chạy checks trong README.

**Nghiệm thu:** một người có Docker làm theo README và chạy được nền tảng; không mất dữ liệu khi recreate mà vẫn giữ volume.

## Các quyết định không chặn scaffold nhưng chặn nghiệp vụ liên quan

- Ai được sửa mã lỗi/trạng thái; Fixed có cần QC xác nhận lại không?
- Quy ước frame bắt đầu, hai đầu range, ranges chồng lặp và submission trùng vùng.
- Xử lý assignment khi thành viên rời nhóm hoặc đổi role.
- Ngưỡng nhắc theo OR/AND và cách đếm frame chồng lặp.
- Dùng Task, Job hay Video trong giao diện.

Lead ghi các mục này vào decision log và yêu cầu quyết định trước khi giao phần schema/service tương ứng. Scaffold, app shell và cấu hình kiểm thử vẫn tiếp tục được.

## Thứ tự và mốc bàn giao

| Mốc | Công việc | Điều kiện qua mốc |
| --- | --- | --- |
| M1 | Repository + AGENTS.md | Có baseline và quy tắc nguồn yêu cầu |
| M2 | Sub-agents + skills | Gọi thử được agent, phát hiện và áp dụng được skill |
| M3 | Next.js foundation | App shell, lint, types, build và browser smoke qua |
| M4 | Docker/local | App + DB chạy theo README, dữ liệu bền vững |

Sau M4 mới giao sprint tính năng đầu tiên. Ưu tiên prototype Matrix bằng dữ liệu gần thực tế để kiểm tra AG Grid Community, multi-code editor và keyboard/focus; tiếp đó làm một luồng xuyên suốt từ Send to QC đến feedback/Fixed khi các quyết định nghiệp vụ liên quan đã chốt.

## Nguồn kiểm tra

- Yêu cầu nội bộ: [MVP-Requirements.md](../../product/mvp-requirements.md).
- Stack nội bộ: [Technology-Stack.md](../../engineering/technology-stack.md).
- [Vercel React Best Practices — nội dung chính thức](https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices).
- [Web Design Guidelines — danh mục và lệnh cài](https://skills.sh/vercel-labs/agent-skills/web-design-guidelines).
- [Vercel agent-skills repository](https://github.com/vercel-labs/agent-skills).
- [Thông báo chuyển Next.js skills](https://github.com/vercel-labs/next-skills).
- [Next.js installation](https://nextjs.org/docs/app/getting-started/installation).

- [UI UX Pro Max — nguồn cài](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill).
- [Frontend Design — Anthropic](https://skills.sh/anthropics/skills/frontend-design).
- [shadcn skill — nguồn chính thức](https://skills.sh/shadcn-ui/ui/shadcn).

## Cập nhật sau setup

Kế hoạch này là hồ sơ setup đã hoàn tất. Cấu trúc hiện tại sau chuyển sang feature-based được mô tả tại [ARCHITECTURE.md](../../ARCHITECTURE.md); tiến độ thay đổi tại [ROADMAP.md](../../ROADMAP.md). Cây thư mục dự kiến trong các phần setup phía trên phản ánh thời điểm lập kế hoạch.
