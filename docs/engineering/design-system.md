# FrameRelay design system

Áp dụng cho giao diện ứng dụng, không phải landing page. Đã tra skill `ui-ux-pro-max` với `collaboration workspace dense`; chỉ dùng hướng enterprise nhẹ, focus rõ và spacing đều. Không dùng bố cục landing, CTA marketing hoặc font CDN mà kết quả gợi ý.

- Màu semantic: nền `#f7f8fa`, surface trắng, text `#172c39`, text phụ `#566773`, primary xanh rêu `#174d45` với chữ trắng, focus `#28796c`, border `#dce3e5`. Tokens tại `src/app/globals.css` là nguồn triển khai.
- Font Be Vietnam Pro 400/600 có Latin và Vietnamese, đóng gói qua `@fontsource`; icon Lucide SVG local.
- Spacing 4/8px; panel 20–34px; sidebar desktop, header gọn ở màn hình nhỏ; content linh hoạt, không scroll ngang toàn trang.
- Heading trang nghiệp vụ 24px; heading giới thiệu 26–36px; nội dung 12–16px; nhãn phụ 10–11px. Không dùng màu làm dấu hiệu trạng thái duy nhất.
- Focus 3px; có skip link tới main; control chính tối thiểu 44px. Tôn trọng reduced motion; chuyển động chỉ dùng cho phản hồi trạng thái và tương tác.
- Có loading, error kèm retry và empty state thật. Dashboard tổng quan được người dùng duyệt dùng fixture minh họa có nhãn rõ, tách khỏi dữ liệu thật. Không hiển thị số liệu giả dưới dạng dữ liệu thật, nút chức năng chưa triển khai hoặc nhãn realtime khi chưa kết nối.
- Matrix sau này chỉ cuộn ngang trong vùng bảng; kiểm tra keyboard/editor với dữ liệu gần thực tế trước triển khai toàn bộ.

Kiểm tra desktop, 375–390px, zoom 200%, tiếng Việt/chữ dài, keyboard, local assets và hydration bằng browser smoke. Chưa cung cấp bộ chuyển dark mode trong foundation.

## Header và bố cục trang nghiệp vụ

- [PageLayout](../../src/shared/components/templates/page-layout.tsx) nhận header/children và className để giới hạn chiều rộng theo màn hình, giữ khoảng cách dọc 24px. Không tạo thêm main hoặc quản lý bố cục cột của feature.
- [PageHeader](../../src/shared/components/molecules/page-header.tsx) render một h1 24px, hỗ trợ mô tả và slots metadata/actions. Tiêu đề dài được xuống dòng; actions chuyển hàng trên màn hình nhỏ. Không dùng nhãn viết hoa lặp hoặc đưa thông tin transport/lưu trữ vào tiêu đề sản phẩm.
- Header của Inbox/Notifications nằm ngoài panel; query/loading/error của nội dung vẫn do feature quản lý. Account dùng cùng header, giữ giới hạn chiều rộng và mục đóng/mở. Overview dùng cùng PageHeader/PageLayout; đăng nhập giữ cách trình bày riêng.
- Typography header dùng selector riêng `.page-header h1`, không cần ghi đè important. Shared nhận nội dung qua props, không suy ra từ pathname hoặc chứa quyền/session.

- Điều hướng về cấp cha nằm trong breadcrumb trên AppShell; không lặp link quay lại trong PageHeader hoặc nội dung trang. Tầng app ghép đường dẫn từ route và query hiện có; shared chỉ render props, nhãn cuối dùng `aria-current="page"`. Breadcrumb xuống hàng trong header ở viewport hẹp, tên dài không làm tràn ngang.

## Loading trang và vùng nội dung

- [PageLoading](../../src/shared/components/templates/page-loading.tsx) là fallback dùng chung cho route và trang chi tiết đang lấy dữ liệu. Chỉ bố trí vùng tải ở giữa nội dung với chiều cao theo viewport; không dựng tiêu đề, panel hay form giả cho mọi trang.
- [ContentLoading](../../src/shared/components/molecules/content-loading.tsx) ghép [LoadingMark](../../src/shared/components/atoms/loading-mark.tsx) và nhãn trạng thái. Dùng lại trong panel, với `compact` cho vùng nhỏ như fallback điều hướng. Feature truyền nhãn tiếng Việt; tiêu đề/bộ lọc đã sẵn sàng vẫn hiển thị, query/error/empty state do feature quản lý.
- LoadingMark dùng icon Layers3 đồng bộ thương hiệu, vòng gradient xanh mint–xanh dương–tím và nền sáng nhẹ (104px mặc định, 72px compact); màu nhấn nằm trong stylesheet toàn cục, giới hạn bằng tiền tố `loading-mark`. Chỉ vòng ngoài xoay bằng transform; không dùng phần trăm tiến độ giả, không thêm dependency hoặc JavaScript điều khiển animation.
- `hideLabel` ẩn nhãn nhìn thấy trên hồ sơ, vẫn giữ biểu tượng và một thông báo `role="status"` cho trình đọc màn hình. Biểu tượng trang trí có `aria-hidden`; reduced motion tắt animation và giữ dấu hiệu tải tĩnh.

## QC Matrix — quy tắc đã kiểm tra kỹ thuật

- Grid có vùng cuộn ngang/dọc riêng, ID hàng theo Track và ID cột theo frame; không làm tràn ngang trang. Danh mục mã lỗi truyền bằng dữ liệu vào custom editor Community; không dùng Enterprise range selection hoặc rich select.
- Enter/F2 mở editor; ↑/↓ di chuyển qua mã/nút không lỗi, Space chọn/bỏ; Enter commit, Escape hủy nháp và trả focus về ô; Tab/Shift+Tab commit rồi sang ô. Grid phải nhường xử lý phím cho editor. Bản nháp khác dữ liệu đã commit; mở lại và cuộn phải giữ dữ liệu đã commit.
- Trạng thái bằng chữ/ký hiệu: `— Không tồn tại`, `○ Chưa QC`, `✓ Không lỗi`, `! P, T`. Không suy diễn thiếu kết quả là đã QC; phạm vi tồn tại lấy từ ranges. Chưa cung cấp workflow Fixed hoặc quyền sửa ô thật.
- Nhãn tiếng Việt dài được xuống dòng trong editor; viewport nhỏ hoặc CSS zoom > 1 dùng popup cố định trong viewport, tính kích thước theo zoom để giữ control/focus nhìn thấy được. Desktop thông thường popup bám ô. Đã kiểm tra 1440px, 375px, 390px (keyboard) và CSS zoom 200%; đây chưa thay kiểm tra browser zoom/thiết bị thật khi tích hợp M12.
- Có loading, error/retry, empty mô phỏng trong prototype. Blur ra ngoài popup commit theo AG Grid; Escape hủy trước khi chuyển vùng nếu cần. Thay vùng đóng editor còn mở và focus ô đầu khi grid sẵn sàng; dữ liệu đã commit trong phiên bộ nhớ vẫn giữ khi quay lại vùng, refresh xóa. Fixture không được dùng trên route sản phẩm.
- M12 dùng [contract đọc vùng](matrix-region-contract.md): mặc định 100 frame, tối đa 200 frame và 50 Track/lần tải. Không áp giới hạn tổng Track/frame của Job từ giới hạn UI. Việc đọc DB, kiểm tra quyền và lưu/revision phải được bổ sung khi tích hợp thật.

## Atomic Design — quy ước đã chốt 2026-11-09

Chỉ áp dụng Atomic Design cho UI tự viết, trung lập domain trong `src/shared/components`. UI nghiệp vụ giữ tại `src/features/<feature>/components`, tổ chức theo trách nhiệm của feature; không chia thư mục `atoms`, `molecules`, `organisms`, `templates` hoặc `pages` trong feature. Component nghiệp vụ không chuyển sang shared chỉ để phân cấp atomic.

| Cấp | Trách nhiệm | Vị trí khi phát sinh component mới |
| --- | --- | --- |
| Atoms | Thành phần nhỏ dùng chung như nhãn hoặc icon | `src/shared/components/atoms/` |
| Molecules | Nhóm nhỏ dùng chung có một chức năng, như trường nhập kèm nhãn/lỗi | `src/shared/components/molecules/` |
| Organisms | Khối UI hoàn chỉnh dùng chung, trung lập domain | `src/shared/components/organisms/` |
| Templates | Bố cục dùng chung nhận nội dung qua props/slots | `src/shared/components/templates/` |

Màn hình và form nghiệp vụ nằm trong `src/features/<feature>/components`, ví dụ `group-page.tsx`, `user-dropdown.tsx` và `change-password-form.tsx`. `src/app/**/page.tsx` vẫn là route adapter mỏng; không tạo cấp Pages trong shared.

### Bộ nền shadcn/ui

- Component do CLI sinh giữ tại [shared UI](../../src/shared/components/ui), theo aliases trong [components.json](../../components.json), style `base-nova`, primitive Base UI. Đây là lớp nền tái sử dụng cho các cấp atomic; một file compound như Dialog/Sidebar có thể chứa nhiều cấp, không ép tất cả thành atom hay tách nhỏ code generated.
- Bộ nền đã cài đủ 64 module có file trong registry `base-nova` ngày 2026-11-09, gồm Sonner được thêm riêng do `--all` bỏ qua. Mục `form` trong registry không có file; form dùng React Hook Form/Zod hiện có cùng Field.
- Hook do registry sinh thuộc `shared/hooks`, helper thuộc `shared/lib`. Giữ cấu trúc upstream để cập nhật thuận tiện; không tạo wrapper chỉ để đổi tên hay đủ cấp atomic.
- Cài bộ component bằng `pnpm exec shadcn add --all --yes` với CLI đã khóa trong dự án. Phạm vi gồm các component CLI hỗ trợ cho style hiện tại, không gồm blocks/demo/registry bên thứ ba. Data Table, Date Picker và Typography trên trang hướng dẫn có thể là công thức ghép, không mặc định có file riêng do CLI sinh.
- Base UI dùng `render` cho composition khi component hỗ trợ; kiểm tra API thực tế, không áp `asChild` của Radix. Import trực tiếp từng module, ví dụ `@/shared/components/ui/button`; không tạo barrel gom cả bộ UI hoặc import mọi component vào layout.
- Bản generated có thể giữ copy upstream. Khi đưa vào sản phẩm, dùng nhãn tiếng Việt, trạng thái loading/error/empty thật, keyboard/focus và kích thước control theo quy tắc phía trên. Có sẵn Chart/Table không thay AG Grid Community của QC Matrix; không tự nối provider/toast/sidebar vào ứng dụng chỉ vì đã cài.

### Ranh giới và cách áp dụng dần

- Trong shared, chiều ghép UI: templates/organisms → molecules → atoms/UI nền. Component cấp thấp không import cấp cao; cấu trúc atomic không thay chiều phụ thuộc `app → features → shared`.
- Shared không chứa session, quyền hoặc workflow feature. Template nhận slots; query/mutation nằm trong hook/container của feature, validation/authorization vẫn ở server. Không deep-import component private giữa các feature.
- Server Components là mặc định, chỉ thêm `"use client"` ở ranh giới tương tác. Atomic level không quyết định component chạy phía nào.
- Chỉ tạo thư mục cấp atomic khi có component thật. UI shared có trước quy ước này (gồm `shared/components/layout/app-shell.tsx`) giữ vị trí hiện tại cho đến khi refactor màn hình liên quan; khi di chuyển phải sửa imports/tài liệu và kiểm tra hồi quy. Lần cài bộ nền này chưa phải đợt chuyển toàn bộ UI hiện hữu.

## Workspace Task và Job

Trang nhóm chỉ hiển thị danh sách Task/Job. Toolbar chứa số lượng trong phạm vi được xem và nút Thêm Task; desktop dùng danh sách Task bên trái, chi tiết Job bên phải, màn hình hẹp xếp dọc. Empty state có biểu tượng trung lập, một câu hướng dẫn và hành động ở toolbar; không dùng form lớn thường trực hoặc nhiều panel lồng nhau. Thêm Task/Job dùng Dialog, Field/Input/Button hiện có, có Hủy và trạng thái pending. Job hiển thị tên, bounds frame và người phụ trách. Quản lý thành viên mở trong dialog rộng tối đa 72rem tại workspace, cố định header/nút đóng và form thêm thành viên; chỉ danh sách có vùng cuộn riêng. Form bố trí Annotator và QC theo chiều dọc; viewport rất thấp cho phép thu gọn phần thêm để giữ danh sách nhìn thấy được: thẻ thành viên có vai trò và Job/Task/frame; owner có form thêm thành viên. Thành viên đã được gán Job hiển thị lý do khóa thay cho thao tác đổi vai trò/loại/rời nhóm.

Form tạo Job nhập tên, số lượng object và số lượng frames với placeholder ví dụ; số lượng để trống ban đầu và yêu cầu số nguyên dương. Assignment dùng Select shared, nhãn người được chọn hiển thị tên; mỗi role có placeholder riêng và thông báo khi chưa có thành viên phù hợp.
