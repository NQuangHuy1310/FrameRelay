# M05 — Tổ chức code theo feature

## Bối cảnh và mục tiêu

Foundation đã hoàn tất. Chuyển cấu trúc theo tầng kỹ thuật sang feature-based để thay đổi một tính năng không phải tìm code ở nhiều thư mục toàn cục. Giữ nguyên giao diện, routes, database schema và stack.

## Cấu trúc và tích hợp

- [src/app/page.tsx](../../src/app/%28workspace%29/page.tsx) chỉ render màn hình từ feature `overview`.
- Màn hình tổng quan chuyển tới [overview-page.tsx](../../src/features/overview/components/overview-page.tsx).
- UI, layout, helpers và hạ tầng không thuộc riêng feature chuyển vào `src/shared/`.
- Cập nhật aliases trong [components.json](../../components.json), schema path trong [drizzle.config.ts](../../drizzle.config.ts), imports và cấu hình test discovery.
- Hướng dẫn auth chưa có implementation được lưu trong [backend.md](../engineering/backend.md), không giữ README trong thư mục source rỗng.
- Không tạo trước các features chưa triển khai hoặc thay đổi migrations đã áp dụng.

## T1 — Chuyển source và cấu hình

Di chuyển code hiện có, tách màn hình overview thành các component có trách nhiệm rõ ràng, giữ Server Components và markup/classes hiện tại. Route entry point chỉ composition. Cập nhật tất cả imports và tooling paths liên quan.

## T2 — Hướng dẫn và nguồn tài liệu

Viết [ARCHITECTURE.md](../ARCHITECTURE.md) mô tả code sau chuyển đổi; [ROADMAP.md](../ROADMAP.md) ghi trạng thái. Cập nhật [AGENTS.md](../../AGENTS.md), README, hướng dẫn agents và tài liệu backend/testing. Kế hoạch setup cũ và setup-report là hồ sơ lịch sử; không viết lại như thể cấu trúc mới đã tồn tại lúc setup.

## T3 — Kiểm chứng

Chạy lint, typecheck, unit tests, build và Playwright trên server chạy source hiện tại. Kiểm tra imports cũ, path shadcn và schema discovery. Không chạy migration hoặc thao tác DB vì schema/SQL không đổi; DB integration không cần lặp lại cho việc đổi đường dẫn.

## Tác động

Các features sau này đặt UI, validation, types, client hooks và server services gần nhau; chỉ tạo subfolder khi có code. Hạ tầng DB và cấu hình ở shared, domain schema/repository ở feature. Ranh giới chi tiết nằm trong [ARCHITECTURE.md](../ARCHITECTURE.md).

## Kết quả nghiệm thu — 09/11/2026

- T1/T2/T3 hoàn tất. Source hiện có feature overview và shared infrastructure, các imports/tooling paths đã cập nhật. Không thêm dependency hoặc thay schema/migrations.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (2 cases), `pnpm build` đều qua.
- Playwright chạy trên production build của source mới tại cổng 3105: 2 cases desktop/narrow qua; kiểm tra keyboard, anchor, zoom, reduced motion, overflow và không lỗi browser/CDN requests. Server kiểm thử tạm đã được dừng.
- Next.js phát cảnh báo script `next start` khi cấu hình output standalone; server vẫn phục vụ thành công browser smoke. Quy trình Docker standalone không thay đổi và không được rebuild/chạy lại trong lần refactor này.
- Các liên kết local của tài liệu cập nhật đều trỏ tới file tồn tại; không còn imports trỏ tới các cây source cũ.
- Không chạy DB integration hoặc migration vì chỉ đổi vị trí schema/config path; SQL và hành vi DB không đổi.
