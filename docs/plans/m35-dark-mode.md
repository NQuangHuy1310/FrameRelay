# M35 — Theme theo thiết bị và dark mode

Áp dụng ranh giới [kiến trúc](../ARCHITECTURE.md): provider và bộ chọn theme thuộc shared; app chỉ ghép provider, layout. Dùng `next-themes` đã cài, giữ bộ token shadcn hiện có.

## Triển khai

1. Gắn ThemeProvider dùng class trên html, mặc định system, theo dõi thay đổi thiết bị và lưu lựa chọn thủ công. Chỉ suppress hydration trên html do script theme cập nhật trước paint.
2. Thêm bộ chọn Theo thiết bị/Sáng/Tối trên header bằng popover shadcn với trigger icon, giữ SSR và hydration nhất quán.
3. Giới hạn override palette sáng; đổi nền/text cố định của shell, dashboard, Matrix/editor/legend sang token hỗ trợ cả hai theme. AG Grid dùng CSS variables để chuyển màu mà không dựng lại grid.

## Kiểm chứng

- Browser desktop/narrow: system sáng/tối, đổi thiết bị khi đang mở trang, chọn thủ công và giữ sau refresh, quay về system, điều hướng và không lỗi hydration.
- Kiểm tra palette thực tế shell/dashboard/form, popup và Matrix qua prototype hiện có.
- Chạy lint, typecheck, unit tests, build và E2E trên source hiện tại; không thay DB/dependencies.

## Kết quả

Kiểm chứng ngày 2026-11-09:

- `pnpm lint`: đạt. `pnpm test`: 34 tests đạt. Format các file UI/theme và `git diff --check`: đạt.
- `MATRIX_PROTOTYPE=1 pnpm test:e2e`: 15 đạt, 19 skip (auth/DB không bật và bài đo narrow). Kiểm tra system/manual/persistence, keyboard, focus, editor/grid chuyển màu, foundation và prototype desktop/narrow.
- Sau khi lưu ảnh: `pnpm test:e2e tests/e2e/theme.spec.ts`: 2 đạt, 2 prototype skip có lý do. Đã xem ảnh popover dark trên desktop và mobile tại `test-results/` (không commit).
- `pnpm build`: bundle biên dịch thành công nhưng TypeScript chặn ở thay đổi Jobs đang có song song: `src/features/jobs/job-matrix-rows.ts:60`, `annotations` suy luận `Record<string, string>` thay vì union trạng thái. `pnpm typecheck` báo cùng lỗi. Không sửa luồng annotation ngoài phạm vi theme.
- File types cũ của route prototype trong `.next-e2e/` đã được dọn sau khi harness kết thúc; không thay source route hoặc DB. Một lượt E2E trung gian va chạm server khác và một lượt mất kết nối khi server đó dừng; kết quả 15 đạt ở trên là lượt harness riêng chạy source mới thành công.


## Điều chỉnh palette theo phản hồi — 2026-11-09

- Thay palette xám mặc định bằng nền xanh than, surface phân tầng và primary xanh ngọc tại `src/app/globals.css`; giữ semantic tokens để button, form, dialog và shell cùng nhận màu.
- Đồng bộ header Matrix với tông xanh than/ngọc, giữ màu riêng và ký hiệu của trạng thái QC; dùng chart tokens có sắc độ riêng. Không đổi logic theme, dữ liệu hoặc dependencies.
- Kiểm chứng: lint/typecheck/unit/build, E2E theme và prototype desktop/narrow; xem ảnh thực tế và đo tương phản text chính/phụ, primary, accent và trạng thái Matrix.

Kết quả điều chỉnh palette:

- `pnpm lint`, `pnpm test` (14 tests), `pnpm typecheck` và `pnpm build`: đạt. Lượt đầu bị types route cũ trong `.next-e2e` và import auth đang chỉnh trong workspace; sau khi source auth hoàn tất, sinh lại route types và chuyển types dev cũ sang scratch với đuôi `.bak`, hai checks cuối đạt. Không sửa source auth.
- `MATRIX_PROTOTYPE=1 pnpm test:e2e tests/e2e/theme.spec.ts`: 4/4 đạt, desktop/narrow, gồm system/manual/persistence và editor portalled chuyển theme mà không reset grid. Server kiểm thử đã dừng, adapter prototype đã gỡ.
- Đã xem ảnh shell desktop 1440px/mobile 390px và grid prototype dark; ảnh ở `scratch/dark-palette/`, không đưa vào Git. Chưa kiểm tra dashboard có dữ liệu đăng nhập trong lượt đổi màu này.
- Đo tương phản token: text/nền 14,67:1, text/card 12,72:1, text phụ/muted 5,93:1, chữ/nút primary 8,64:1, chữ/accent 7,51:1; text trên các nền trạng thái Matrix tối thiểu 7:1.

## Palette tối theo hướng Notion — 2026-11-09

Người dùng không duyệt palette xanh than/ngọc và chọn hướng Notion: nền charcoal hơi ấm, surface chênh nhẹ, chữ trắng ngà, màu nhấn xanh lam giảm bão hòa chỉ cho hành động chính. Thay tokens dark trong globals CSS; header Matrix chuyển xám ấm, giữ màu trạng thái nghiệp vụ. Kiểm chứng static/build, theme E2E và ảnh desktop/mobile trước bàn giao.

Kết quả palette Notion:

- `pnpm lint`, `pnpm typecheck`, `pnpm test` (14 tests), `pnpm build`: đạt. `MATRIX_PROTOTYPE=1 pnpm test:e2e tests/e2e/theme.spec.ts`: 4/4 đạt desktop/narrow.
- Đã xem ảnh shell desktop với palette mới; ảnh shell desktop/mobile và login tại `scratch/dark-palette/notion-*.png`. Trang auth có palette cục bộ riêng trong thay đổi workspace khác, không chỉnh override đó ở lượt này. Dashboard có dữ liệu đăng nhập chưa kiểm chứng trực quan.
- Tương phản text/nền 14,24:1, text/card 13,19:1, text phụ/muted 6,15:1, chữ/primary 7,23:1 và chữ/accent 11,30:1.
- Server ghi một hydration warning ở input password (`caret-color: transparent`) khi chụp ảnh login đồng thời với E2E; 4 bài theme vẫn đạt. Đây là quan sát ở trang auth ngoài phần CSS globals đang chỉnh.
