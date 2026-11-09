# M15 — Bộ component shadcn/ui và Atomic Design

Trạng thái: hoàn tất 2026-11-09 theo yêu cầu bổ sung; độc lập với nghiệp vụ M12–M14. Ranh giới module giữ theo [kiến trúc](../ARCHITECTURE.md).

## Phạm vi và cách thực hiện

- T1 — Dùng CLI shadcn đã cài, cấu hình `base-nova` và `pnpm exec shadcn add --all`; kiểm tra dry run trước khi ghi. Cài các dependency cần cho component; giữ phiên bản stack hiện có và Button đã dùng. Phạm vi là các mục component mà registry chính thức hỗ trợ cho cấu hình này, không gồm blocks, demo hay registry bên thứ ba.
- T2 — Ghi quy ước Atomic Design tại [design system](../engineering/design-system.md), dẫn từ AGENTS.md. Giữ component generator trong `src/shared/components/ui`; chỉ tổ chức UI tự viết, trung lập domain theo cấp atomic trong `src/shared/components`; UI nghiệp vụ giữ trong `src/features/<feature>/components` theo trách nhiệm, không chia cấp atomic. Chỉ tạo cấp khi có component thực tế; chưa di chuyển toàn bộ UI nghiệp vụ hiện có trong lần cài này.
- T3 — Kiểm tra imports, dependency diff và CSS; chạy lint, typecheck, unit tests, build và E2E foundation trên source hiện tại. Không thay DB nên không cần integration DB.

## Điểm tích hợp

`components.json` giữ aliases shared; hook UI dùng chung thuộc `src/shared/hooks`. App vẫn ghép route/providers, feature sở hữu workflow; không thêm barrel toàn bộ UI hoặc đưa mọi component vào root layout. Component generated có thể giữ cấu trúc upstream theo AGENTS.md.

## Bằng chứng kiểm chứng

Kiểm chứng ngày 2026-11-09:

- `pnpm exec shadcn add --all --dry-run`, sau đó `pnpm exec shadcn add --all --yes`: tạo 65 file mới, giữ Button đang có (CLI chỉ format lại Button). Thêm riêng `pnpm exec shadcn add sonner --yes` vì `--all` bỏ qua mục này.
- Đối chiếu `https://ui.shadcn.com/r/styles/base-nova/registry.json`: 64 mục `registry:ui` có file và đủ 64 module tương ứng tại `shared/components/ui`, không thiếu/thừa. `form` là mục rỗng không sinh file; dùng React Hook Form/Zod hiện có cùng Field. Thêm hai hooks và helper highlighter từ registry; manifest/lockfile có 11 dependency trực tiếp mới, phiên bản stack cũ giữ nguyên.
- `pnpm lint`: đạt sau điều chỉnh Carousel và `useIsMobile` dùng `useSyncExternalStore` thay cập nhật state đồng bộ trong effect. Carousel gỡ cả listener `select` và `reInit` khi cleanup.
- `pnpm typecheck`: đạt; `pnpm test`: 7 files/13 tests đạt; `pnpm build`: đạt.
- `pnpm test:e2e`: 2 foundation tests đạt trên desktop/narrow, server source mới cổng 3109; 14 tests auth/prototype skip theo cờ mặc định. Không chạy integration DB vì không đổi DB. Chưa kiểm chứng tương tác từng component chưa được sử dụng.
- `git diff --check` và kiểm tra đường dẫn tài liệu sửa đổi: đạt. Giữ các chỉnh sửa có sẵn của người dùng ở AppShell/Prettier.

Atomic Design đã ghi trong design system và dẫn từ AGENTS.md/architecture. Theo điều chỉnh phạm vi ngày 2026-11-09, Atomic Design chỉ áp dụng trong `src/shared`; các màn hình nghiệp vụ giữ cấu trúc theo feature. Tại thời điểm nghiệm thu M15, chưa nối toast/theme/provider mới vào runtime. Việc cài thư viện không nghiệm thu các workflow M12–M14.
