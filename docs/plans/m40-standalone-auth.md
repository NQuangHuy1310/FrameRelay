# M40 — Trang tài khoản độc lập

## Phạm vi và tích hợp

Theo yêu cầu người dùng, `/login` có hai phần: giới thiệu FrameRelay bên trái và form bên phải; chuyển đăng ký dùng cùng layout. Không có card/khung bao; trang phủ toàn viewport, desktop chia hai phần bằng nhau 50/50, dùng palette đen/trắng/xám riêng cho auth ở cả hai theme. Mobile xếp dọc và cuộn trang tự nhiên. Giữ validation, auth client, session và redirect hiện có.

Dựa trên [kiến trúc](../ARCHITECTURE.md), root layout chỉ ghép providers; route group `(workspace)` nhận AppShell và các trang nghiệp vụ, giữ nguyên URL. Shared SplitLayout nhận introduction/children, chỉ chịu trách nhiệm chia hai cột. Feature AuthLayout nhận children, sở hữu giới thiệu và tools/footer, không import AuthForm. `app/login/layout.tsx` ghép AuthLayout; page chỉ render AuthForm Client. Các màn auth mới có thể dùng lại AuthLayout. Không thêm dependency hoặc thay schema.

## Thực hiện

- T1: chuyển composition AppShell vào `(workspace)/layout.tsx`, di chuyển routes nghiệp vụ cùng loading; giữ API và error/not-found root.
- T2: thêm layout hai phần thuộc auth, dùng tokens/font hiện có, link tổng quan và nút đổi theme; form primary rộng toàn khối. Dùng Controller cùng FieldGroup/Field/FieldLabel/Input/FieldDescription/FieldError hiện có theo mẫu người dùng cung cấp; AuthField dùng chung cũng áp dụng cho hồ sơ/đổi mật khẩu.
- T3: cập nhật foundation E2E cho trang auth độc lập, kiểm tra đăng ký/validation, responsive, zoom, theme và quay lại workspace; chạy lint/typecheck/unit/build/E2E từ source hiện tại.

## Kiểm chứng

Hoàn tất 2026-11-09. `pnpm lint`, `pnpm typecheck`, `pnpm test` (14 tests) và `pnpm build` đạt. `pnpm test:e2e --output=scratch/m40-layout-e2e`: 8 đạt, 30 bỏ qua theo cấu hình DB/prototype; server do Playwright khởi chạy trên source hiện tại. Kiểm tra hai theme, hai cột bằng nhau, sát mép viewport, chuyển đăng ký/validation/reset, zoom 200%, theme persistence và điều hướng workspace; đã xem ảnh desktop sáng/tối và mobile. Ảnh kiểm tra trong scratch là artefact tạm, không thuộc Git.

Các lượt đầu vướng artefact type cũ và test output của lượt khác; lần cuối chạy ổn định với thư mục output riêng. Layout mới giữ palette trung tính riêng, không phụ thuộc palette xanh của workspace. Không đổi DB nên không yêu cầu integration DB. E2E mặc định chỉ kiểm tra layout/validation client; luồng tạo tài khoản thật tiếp tục thuộc bộ `AUTH_E2E=1` với DB test riêng.


## Chuyển sang Tailwind theo phản hồi người dùng

Bỏ `auth-layout.css` và `split-layout.css`; toàn bộ responsive/theme/spacing chuyển vào utilities trong TSX. Giữ cấu trúc SplitLayout → AuthLayout → children và form Field/Controller. Thêm quy định Tailwind tại AGENTS.md; không chuyển CSS legacy ngoài phạm vi. Kiểm tra lại lint/typecheck/unit/build và source E2E với output riêng tại `scratch/m40-tailwind-e2e`.

Kết quả chuyển Tailwind (2026-11-09): lint/typecheck/build đạt, 14 unit tests đạt; E2E 8 đạt và 30 bỏ qua theo cấu hình DB/prototype. Đã xem ảnh desktop sau chuyển đổi.

## Rà soát trước commit — 2026-11-09

E2E đầy đủ phát hiện lỗi hồi quy khi thông báo validation biến mất lúc blur: chiều cao Field thay đổi, dịch chuyển nút trước khi click được xử lý ở form hồ sơ và đổi mật khẩu. Giữ vùng thông báo `min-h-5`, chuyển hai form dùng Controller để đồng bộ Input/giá trị reset. Nhóm auth/profile chạy lại đạt 6/6; lượt E2E cuối bật `AUTH_E2E=1` trên source hiện tại và DB test riêng đạt 30, bỏ qua 8 bài prototype theo cấu hình. Lint/typecheck và 14 unit tests đạt; toàn bộ 15 integration tests đạt trên DB test riêng. Bộ unit hiện tại đã bỏ 5 file cũ, không coi 14 bài còn lại là bao phủ toàn bộ Matrix contract.
