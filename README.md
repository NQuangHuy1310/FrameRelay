# FrameRelay

Ứng dụng local phối hợp Annotation–QC: tài khoản, nhóm, Job/Track, gửi QC, Inbox và thông báo qua HTTP đã có. Matrix nghiệp vụ, feedback/kiểm tra lại và SSE chưa triển khai; xem [roadmap](docs/ROADMAP.md).

## Chạy bằng Docker

Yêu cầu Docker Desktop đang chạy, Docker Compose. Cài/build lần đầu cần Internet; sau đó dùng images local.

```sh
cp .env.example .env
openssl rand -hex 20  # dùng kết quả cho POSTGRES_PASSWORD
openssl rand -hex 32  # dùng kết quả cho BETTER_AUTH_SECRET
```

Điền hai giá trị vào `.env`. Để dùng `pnpm dev`, sửa password trong `DATABASE_URL` cho khớp; nên dùng password hex để không cần URL-encode. Compose tự tạo URL nội bộ với host `db`. `.env` bị Git và Docker build context bỏ qua. Trong workspace đã setup, `.env` local đã được sinh an toàn, không cần ghi đè.

```sh
docker compose up -d --build --wait
```

Mở [http://localhost:3000](http://localhost:3000). Compose chạy migration one-shot sau khi DB healthy, sau đó khởi động app production non-root. Hai services thường trực là app và db; migration ở trạng thái exited(0) là bình thường. Healthcheck app hiện kiểm tra HTTP shell; cấu hình server được validate trước khi Node server nhận request; healthcheck chưa diễn tập toàn workflow auth/DB. DB không publish ra host. Chỉ app bind `127.0.0.1:3000`.

```sh
docker compose logs app migrate
docker compose down
# Khởi động lại từ images đã build, không tải/build:
docker compose up -d --no-build --pull never --wait
# Chạy lại migrations đã có trong image:
docker compose run --rm migrate
```

Để kiểm chứng container không cần Internet, sau khi đã build: `docker compose down` rồi `docker compose -f compose.yaml -f compose.offline.yaml up -d --no-build --pull never --wait`. Network internal chặn egress; trên Docker Desktop, cổng host có thể không truy cập được trong chế độ này, kiểm tra HTTP từ trong container. Kết thúc bằng `docker compose down` rồi khởi động Compose mặc định để dùng trình duyệt.

Dữ liệu lưu tại named volume `framerelay_postgres_data`, còn nguyên qua down/up và recreate container. `docker compose down -v` xóa volume và dữ liệu. Sau khi thay schema: generate migration, review SQL rồi build image mới; không sửa migration đã áp dụng.

## Phát triển bằng Node

Toolchain khóa Node 24.21.0 (`.nvmrc`), pnpm 12.4.1. Tất cả dependencies và base images khóa phiên bản cụ thể.

Mở Docker Desktop trước. Nếu vừa clone repo và chưa có dependencies, chạy `pnpm install --frozen-lockfile`. Lần đầu hoặc sau khi có migrations mới:

```sh
nvm use
pnpm dev:setup
```

Hằng ngày chỉ cần:

```sh
pnpm dev
```

`pnpm dev` bật riêng PostgreSQL bằng Compose dev, chờ healthcheck tối đa 60 giây rồi chạy Next.js trên máy tại [http://localhost:3000](http://localhost:3000). DB đang healthy được dùng lại. Ctrl+C dừng Next.js; DB tiếp tục chạy và giữ dữ liệu.

Script dùng nguyên `.env`: `DATABASE_URL` trỏ `127.0.0.1:5432`, password khớp DB; `BETTER_AUTH_URL=http://localhost:3000`. Không tự ghi đè URL, migrate hoặc dừng app Docker mỗi lần dev. Cổng 3000 được chỉ định rõ; nếu bị chiếm, Next.js báo lỗi thay vì tự đổi cổng. Nếu app Docker đang dùng cổng này, chủ động chạy `docker compose stop app` trước khi dev.

Các lệnh riêng:

- `pnpm db:up`: bật/chờ DB Docker local.
- `pnpm db:stop`: dừng riêng DB, giữ volume.
- `pnpm db:migrate`: áp dụng migrations qua URL trong `.env`.
- `pnpm dev:next`: chỉ chạy Next.js, dành cho DB đã được quản lý sẵn và harness kiểm thử.

Font Be Vietnam Pro và Lucide được đóng gói local; không dùng CDN khi vận hành.

## Kiểm tra

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

Playwright mở server source mới cổng 3109 và không dùng lại server khác. Mặc định chỉ chạy foundation; xem [testing](docs/engineering/testing.md) để bật auth/workflow E2E với DB test riêng. Với production Docker đang chạy:

```sh
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3000 pnpm test:e2e
```

DB kiểm thử riêng, dữ liệu tạm trong tmpfs, cổng 5433:

```sh
docker compose -f compose.test.yaml up -d --wait
TEST_DATABASE_URL=postgresql://framerelay_test:test_only_password@127.0.0.1:5433/framerelay_test pnpm test:integration
docker compose -f compose.test.yaml down
```

## Backup và restore

Backup chứa dữ liệu/credential của ứng dụng: lưu ngoài repo, bảo vệ file. Dừng app trước restore và dùng bản backup từ cùng PostgreSQL major.

```sh
mkdir -p backups
docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > backups/framerelay.dump
docker compose stop app
docker compose exec -T db sh -c 'pg_restore --clean --if-exists --no-owner --exit-on-error -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < backups/framerelay.dump
docker compose up -d app --wait
```

## Cấu trúc và tài liệu

- [src/app](src/app/page.tsx): routes/layouts và composition mỏng.
- [src/features](src/features/overview/components/overview-page.tsx): code theo tính năng; module map hiện tại ở tài liệu kiến trúc.
- [src/shared](src/shared/server/db/index.ts): UI/layout, Query provider, env và DB infrastructure dùng chung; [drizzle/](drizzle/0000_minor_vampiro.sql) giữ migrations SQL.
- [Kiến trúc](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md), [kế hoạch chuyển cấu trúc](docs/plans/m05-feature-based-structure.md).
- `tests/`: unit, PostgreSQL integration, browser smoke.
- `docs/`: bắt đầu tại [chỉ mục và quy tắc tài liệu](docs/README.md), có thứ tự đọc theo công việc và nguồn cập nhật cho từng loại thông tin.
- `design/`: [mẫu thiết kế tham khảo](design/README.md), giữ nguyên HTML/ảnh/DESIGN.md nguồn.
- `AGENTS.md`: nguồn yêu cầu, ownership, quy trình kiểm tra và bàn giao.

Nguồn đối chiếu lúc setup: [Next.js installation](https://nextjs.org/docs/app/getting-started/installation), [shadcn Next.js](https://ui.shadcn.com/docs/installation/next), [Drizzle PostgreSQL](https://orm.drizzle.team/docs/get-started-postgresql). Lockfile là nguồn phiên bản triển khai.

## Tài khoản và nhóm

Mở `/login` để đăng ký hoặc đăng nhập local; `/groups` hiển thị nhóm đã tham gia và form tạo nhóm. Người tạo nhóm thêm email tài khoản đã có và gán Annotator/QC (có thể kiêm role). Xem [hướng dẫn backend](docs/engineering/backend.md) cho seed an toàn, [kiểm thử](docs/engineering/testing.md) cho auth/groups E2E với DB riêng. Trong nhóm, owner tạo Job/gán cặp; Annotator khai báo Track/ranges và QC xem dữ liệu đã lưu. Annotator gửi phần việc tới QC; `/inbox` và `/notifications` hiển thị dữ liệu thật sau tải lại, deep link mở đúng Track/ranges. Chưa có Matrix nghiệp vụ, feedback hoặc realtime.

Dữ liệu xem thử local: sau khi có tài khoản và migrations, chạy `pnpm exec tsx --conditions=react-server scripts/seed-demo.mts <email-tài-khoản-đã-có>`. Script thêm nhóm `Demo · Annotation & QC` riêng cho tài khoản đó, 3 Job, 12 Track/24 ranges, 5 lượt gửi pending và thông báo đã đọc/chưa đọc. Tài khoản hiện có đóng vai Annotator ở một Job và QC ở Job khác; mở `/groups`, `/inbox`, `/notifications` bằng chính tài khoản này. Hai tài khoản cộng tác demo được tạo bằng Better Auth với mật khẩu ngẫu nhiên không xuất ra; không cần đăng nhập các tài khoản đó. Script chỉ nhận DB local, không xóa dữ liệu, không sửa tài khoản hiện có và không nhân đôi nhóm khi chạy lại. Không tự migrate; dữ liệu chỉ minh họa các màn hình đã triển khai, chưa giả lập feedback/Matrix UI.
