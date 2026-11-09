# M26 — Ma trận thông tin Job

Ngày: 2026-11-09. Trạng thái: hoàn tất trong phạm vi bảng chỉ đọc.

## Phạm vi

Thay nội dung trống tại Job trong nhóm bằng bảng AG Grid Community theo ảnh tham chiếu: ID, Class cố định, cột frame từ bounds đã nhập và chú giải 12 mã lỗi hard-code. Dùng Track/ranges thật qua API hiện có, không tự tạo Track từ objectCount. Frame chia cửa sổ 100 cột, Track dùng cursor tối đa 50 hàng. Giữ trạng thái chưa QC khác không lỗi; không thêm thao tác ghi hoặc dữ liệu QC giả. Danh mục trong database và chỉnh sửa QC thuộc bước sau.

## Tích hợp

Route kiểm tra session/quyền và groupId như hiện tại rồi render workspace jobs. Workspace dùng TanStack Query hiện có và chuyển Track/ranges thành MatrixRow qua adapter thuần. Tái sử dụng MatrixGrid của qc-matrix bằng contract props (rows/catalog/presentation/readOnly); thêm chế độ spreadsheet, giữ chế độ prototype/editor cũ. CSS grid/editor chuyển khỏi prototype sang component dùng chung trong feature. AG Grid tải động. Không thay DB, API, dependency hoặc quyền. Ranh giới theo [kiến trúc](../ARCHITECTURE.md).

## Công việc và kiểm chứng

- T1: Thêm bảng, chú giải, điều hướng frame/Track và loading/error/empty.
- T2: Cập nhật E2E Job cho nội dung mới; kiểm tra bounds, ranges rời nhau, dữ liệu không tăng theo toàn Job, desktop/narrow.
- T3: Chạy lint, typecheck, unit, build và E2E phù hợp; ghi kết quả thực tế và giới hạn.

## Kết quả kiểm chứng — 2026-11-09

- `pnpm lint`, `pnpm typecheck`, `pnpm test`: đạt; 12 files / 28 unit tests.
- `pnpm build`: đạt, output không có route prototype. Lần build đầu bị giữ bởi tiến trình build trước khi phiên bị ngắt; đã dừng tiến trình của tác vụ. Sau chạy harness, build gặp route types cũ trong `.next-e2e/dev/types` tham chiếu adapter đã gỡ; đã chuyển riêng thư mục generated này sang `/private/tmp`, sinh lại types và build thành công. Không sửa schema/config để bỏ kiểm tra.
- `AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e tests/e2e/jobs.spec.ts --workers=1`: 2/2 desktop/narrow đạt. Kiểm tra ID/Class, frame theo số lượng, empty, ranges rời nhau, truy cập theo quyền, redirect, refresh và không tràn trang; xem ảnh `job-matrix.png` trong artifacts runtime.
- Lần chạy đầu cùng foundation: 6 foundation đạt; Job phát hiện hydration do breadcrumb làm nóng cache trước streamed boundary và assertion cột ngoài viewport hẹp. Đã sửa snapshot hydration tại JobWorkspace, cuộn vùng bảng trước assertion; lần chạy lại Job đạt và không có pageerror.
- `MATRIX_PROTOTYPE=1 pnpm test:e2e tests/e2e/matrix-prototype.spec.ts --grep 'keyboard draft'`: 2/2 desktop/narrow đạt, giữ chọn nhiều mã/commit/cancel/Tab/cuộn/đổi vùng của editor cũ. Không chạy lại benchmark hiệu năng hoặc toàn bộ auth suite.
- `git diff --check`: đạt. Không đổi DB behavior nên không chạy DB integration. Chưa triển khai đọc/ghi kết quả QC theo Job, lưu mã lỗi hoặc editor nghiệp vụ; Job dùng chế độ readOnly rõ ràng. Không tự tạo Track từ số lượng object.

## Điều chỉnh theo phản hồi — 2026-11-09

Người dùng yêu cầu tận dụng chiều rộng còn trống, hiển thị nhiều cột hơn và dùng bộ chọn nhiều lỗi. Mở rộng riêng workspace Job ra toàn chiều rộng nội dung, giảm chiều rộng cột frame và tăng cửa sổ lên 200 frame (đúng giới hạn Matrix). Bật ErrorCodeEditor sẵn có cho ô có Track; giữ nháp theo Track/frame trong phiên trang và qua các lần chuyển vùng, ghi rõ tải lại trang sẽ mất. Không ghi DB hoặc mô phỏng feedback đã lưu. Kiểm tra E2E chọn hai mã, hủy, đổi vùng/quay lại và refresh; không sửa quyền server.

### Kiểm chứng phần điều chỉnh

- `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`: đạt; 29 unit tests, gồm khôi phục nháp đúng Track/range và không tạo ô ngoài phạm vi.
- Auth E2E `jobs.spec.ts --workers=1` trên DB test: 2/2 desktop/narrow đạt; Job 300 frame chuyển 0–199 → 200–299 → quay lại, chọn S+K thành SK/màu cam, Escape giữ kết quả, refresh trở về chưa QC; kiểm tra đủ 12 checkbox và không tràn trang.
- Xem ảnh desktop/mobile trong artifacts runtime; `git diff --check` đạt. Không chạy lại toàn bộ auth/prototype suite hoặc DB integration vì không đổi DB/backend/editor nội bộ.

## Sửa padding và thao tác ô trống — 2026-11-09

Ảnh phản hồi cho thấy grid sát panel, ô ngoài range vẫn focus được nhưng không mở editor. Thêm vùng đệm riêng quanh bảng và tùy chọn `allowAbsentDrafts` cho MatrixGrid, chỉ bật trên Job để người dùng thử chọn lỗi ở mọi frame. Overlay nháp được giữ cả ngoài range trong cửa sổ hiện tại; không sửa Track/ranges thật, không thay contract API hoặc quyền ghi QC. Mặc định prototype vẫn chỉ sửa ô tồn tại, readOnly luôn khóa chỉnh sửa. Kiểm chứng bằng click chuột vào ô trống, chọn M/P, Enter nhận, Escape hủy, đổi vùng/quay lại và refresh.

## Footer cố định và vùng nội dung — 2026-11-09

Theo phản hồi tiếp theo, chuyển footer ra ngoài `.workspace-content` trong AppShell: header/footer nằm cố định trong flex shell cao 100dvh, chỉ vùng nội dung cuộn. Footer không đè nội dung và thu gọn padding dọc; Job đồng bộ padding ngang footer với nội dung. Kiểm tra foundation xác nhận footer giữ tọa độ và cạnh đáy viewport trước/sau cuộn trên desktop/mobile.

### Kết quả sửa padding/ô trống/footer

Hoàn tất 2026-11-09. `pnpm lint`, `pnpm typecheck`, `pnpm test` (30 tests), `pnpm build`, `git diff --check` đạt. Auth E2E jobs + foundation trên DB test: 8/8 desktop/narrow đạt. Click ô trống mở đủ 12 checkbox, chọn M/P thành MP, giữ nháp qua đổi vùng và mất khi refresh; padding bảng tối thiểu 12px. Footer nằm ở đáy viewport và giữ bounding box khi cuộn vùng nội dung, header/sidebar giữ vị trí. Đã xem ảnh editor desktop trong artifacts runtime. Không thay backend, DB/ranges hoặc triển khai lưu QC. Không chạy lại toàn bộ auth/prototype suite.

## Chỉ cuộn trong bảng — 2026-11-09

Người dùng yêu cầu Job vừa khung nội dung, không cuộn toàn trang. Thay chiều cao grid tính từ viewport/min-height bằng chuỗi flex có min-height:0 từ workspace-content → main → Job workspace → panel → vùng bảng. Chú giải chuyển thành mục đóng/mở để giữ không gian bảng trên màn hình hẹp; tiêu đề, toolbar và footer đứng yên. Popup editor gắn vào body để không bị cắt bởi viewport bảng nhỏ. Kiểm tra outer scrollHeight/clientHeight và wheel trong bảng với nhiều Track trên desktop/mobile; giữ keyboard/editor và các trang khác.

## Toolbar gọn và chú giải góc phải — 2026-11-09

Theo yêu cầu tiếp theo, thay hàng chú giải bằng nút Chú giải ở góc phải toolbar, dùng Popover shared có portal, đóng bằng Escape và trả focus. Bốn nút chuyển Frame/Track dùng icon Lucide và Tooltip shared, giữ aria-label để bàn phím/screen reader nhận diện; desktop 32px, thiết bị cảm ứng 44px. Hai nhóm tách bằng đường phân cách. Không thêm dependencies. Kiểm tra popover/tooltip, focus và bố cục chỉ cuộn trong grid với nhiều Track trên desktop/mobile.

### Kiểm chứng cuộn trong bảng và toolbar mới — 2026-11-09

- Lint/typecheck/unit/build đạt; 30 unit tests. Production output không có route thử. Sau harness đã chuyển types dev generated của adapter tạm sang `/private/tmp` để build nguồn sản phẩm không bị tham chiếu route đã gỡ.
- Auth E2E Job trên DB test: 2/2 desktop/narrow đạt. Tạo 21 Track thật, wheel làm tăng scrollTop của `.ag-grid-viewport`; outer `.workspace-content` giữ scrollTop=0 và scrollHeight không vượt clientHeight, header giữ bounding box và footer nhìn thấy. AG Grid 36 dùng `.ag-grid-viewport` cho vùng cuộn thực.
- Popover góc phải mở đủ chú giải màu; Escape trả focus. Desktop hover nút Frame tiếp hiển thị TooltipContent. Chọn nhiều mã, hủy, đổi vùng/refresh và quyền/redirect vẫn đạt.
- Prototype keyboard regression: 2/2 desktop/narrow đạt với popupParent gắn body, gồm multi-select, Enter/Escape/Tab và chuyển vùng. Không chạy lại benchmark hoặc toàn bộ auth suite. `git diff --check` đạt. Không đổi database/backend.

## Trình bày chú giải — 2026-11-09

Theo yêu cầu làm đẹp popover: thay đoạn ký hiệu phân tách bằng `|` bằng definition list hai cột trên desktop/một cột trên mobile, mỗi mã dùng nhãn riêng màu xanh nhẹ. Header có tiêu đề, badge số lượng và mô tả ngắn; trạng thái ô nằm trong khối nền riêng, có ký hiệu và màu để không phụ thuộc màu sắc. Popover giới hạn chiều cao, cuộn nội dung bên trong; giữ vị trí góc phải và hành vi Escape/focus. Không đổi dữ liệu mã lỗi hoặc workflow.

Kiểm chứng phần trình bày: lint/typecheck, 30 unit tests và build đạt; E2E Job 2/2 desktop/mobile đạt, Escape/focus và cuộn trong bảng không hồi quy. Đã xem ảnh popover desktop/mobile; ảnh chụp tắt animation để kiểm tra layout ổn định. Bổ sung kiểm tra popover nằm hoàn toàn trong viewport; chiều cao giới hạn thêm theo `--available-height` của Base UI, nội dung tự cuộn bên trong. Không thêm tests unit cho style thuần, không đổi DB.
