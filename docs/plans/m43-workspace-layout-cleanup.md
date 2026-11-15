# M43 — Làm sạch layout workspace

Trạng thái: hoàn tất phần layout ngày 2026-11-15; giới hạn hồi quy hồ sơ được ghi bên dưới.

## Bối cảnh và phạm vi

Theo [kiến trúc](../ARCHITECTURE.md), AppShell sở hữu khung dùng chung, feature sở hữu nội dung. CSS Job hiện dùng `:has(.job-workspace)` để thay đổi ancestor main/vùng cuộn/footer. Với `cacheComponents`, Next.js giữ route cũ trong Activity ẩn; selector vẫn khớp và làm trang vừa mở mất vùng cuộn/bố cục chuẩn.

## Cách thực hiện

- T1: Gom khung AppShell, typography PageHeader và variant PageLayout vào Tailwind; bỏ các quy tắc global tương ứng. Tách template vùng nội dung có hai chế độ document/workspace, không chứa kiến thức nghiệp vụ.
- T2: Tầng app xác định chế độ theo pathname hiện tại; chỉ route chi tiết Job dùng workspace. Feature Job không điều khiển ancestor. Giữ CSS Matrix legacy ngoài phần layout được sửa. Breadcrumb cuộn ngang một dòng để header không chiếm hết chiều cao khi phóng to 200% trên mobile.
- T3: Kiểm thử điều hướng Job → trang thường → back/forward trên desktop/narrow; kiểm tra Activity ẩn, cuộn, header/footer, responsive và auth độc lập. Chạy lint/typecheck/unit/build/E2E; ghi rõ checks bỏ qua hoặc bị chặn.

## Điểm tích hợp

Workspace route layout ghép AppShell và adapter chọn chế độ; shared template nhận props thuần. PageLayout tiếp tục dùng cho mọi feature, thêm variant workspace cho Job. Không thay API, dữ liệu, quyền hoặc dependencies.

## Kiểm chứng

- Lint, typecheck và production build đạt; 16 unit tests đạt. Formatting các module mới/refactor, liên kết Markdown nội bộ và `git diff --check` đạt.
- Bài E2E mới xác nhận cả desktop/narrow: route Job vẫn attached nhưng hidden sau điều hướng, trang thường cuộn được, header/footer đứng yên, Back/Forward trả đúng mode.
- Lượt hồi quy mở rộng phát hiện profile.spec.ts thất bại desktop/narrow tại thao tác Hủy thay đổi: input vẫn giữ Bản nháp. Không sửa logic hồ sơ trong đợt layout; chưa tuyên bố toàn bộ E2E dự án đạt.
- Các lượt đầu cũng phát hiện header/breadcrumb chiếm vùng nội dung khi zoom 200% trên narrow; đã đổi breadcrumb sang cuộn ngang và cho cụm actions xuống hàng khi thiếu chiều rộng. Lượt cuối foundation/theme/overview/jobs/workspace-layout đạt 16 E2E desktop/narrow, gồm Job zoom 200%; 2 bài theme prototype bỏ qua đúng cấu hình. Lệnh: `AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e tests/e2e/jobs.spec.ts tests/e2e/foundation.spec.ts tests/e2e/workspace-layout.spec.ts tests/e2e/theme.spec.ts tests/e2e/overview.spec.ts --workers=2`. Artefacts disposable tại `scratch/m43-verified-e2e/`.
- DB test riêng từ compose.test.yaml đã có sẵn; chỉ dùng cho E2E, không thay schema/backend hay chạy integration DB. Trình duyệt Orca kiểm tra tổng quan tối màu; URL Job người dùng cung cấp chuyển tới login trong phiên trình duyệt của agent, nên hành trình Job được kiểm chứng bằng tài khoản E2E trên DB test.


## Bổ sung header và footer — 2026-11-15

Theo ảnh và yêu cầu người dùng: chuyển tài khoản từ cuối sidebar lên header, tăng chữ footer và bổ sung ghi nhận người tạo Nguyễn Quang Huy. Tầng app tạo slot session-account độc lập, shared shell nhận navigation/account riêng; UserDropdown bỏ phụ thuộc sidebar và dùng Tailwind, mở xuống dưới header. Mobile giữ avatar, tên đầy đủ trong menu; desktop hiện tên/caption. Footer dùng chữ 12px và mô tả ngắn tiếng Việt, tự xuống dòng. Kiểm chứng bằng auth/foundation/workspace-layout E2E desktop/narrow, Escape/focus, menu tài khoản, footer và checks tĩnh/build.


Kết quả bổ sung: lint/typecheck/build và 16 unit tests đạt. Foundation/theme/workspace-layout/jobs có 12 E2E đạt trên desktop/narrow, 2 theme prototype skip theo cấu hình. Header-account có 2 E2E đạt, kiểm tra tên dài/avatar/menu, Escape/focus, hồ sơ, đăng xuất và viewport giảm một nửa; đã xem ảnh desktop/mobile. Lượt đầu dùng `body.zoom` bị lỗi tọa độ portal trên mobile; đổi phép mô phỏng sang CSS viewport hẹp, không tuyên bố đã kiểm tra browser zoom thật. Artefacts tại `scratch/m43-header-e2e/` và `scratch/m43-header-menu-e2e/`. Các giới hạn hồ sơ đã ghi ở trên vẫn còn.


## Bổ sung Matrix phủ vùng nội dung — 2026-11-15

Ảnh người dùng cho thấy bảng chỉ cao 560px trong panel lớn và có khoảng trống giữa cột frame cuối với Hoàn thành. Nguyên nhân chiều cao: selector CSS legacy `.matrix-grid` nằm ngoài cascade layer thắng utility h-full. Sửa bằng cách để MatrixGrid sở hữu kích thước bằng Tailwind và nhận prop fillContainer từ Job; bỏ selector ancestor gián tiếp. Các cột frame spreadsheet dùng flex cùng minWidth để lấp khoảng trống khi ít frame, tiếp tục cuộn ngang khi nhiều frame. Giữ ID/Hoàn thành cố định và virtualization. Kiểm chứng mới phải đo đáy grid so với panel và frame cuối so với cột Hoàn thành trên màn hình rộng/cao, resize và khi đóng/mở sidebar; không chỉ kiểm tra bảng visible.


Kết quả bổ sung Matrix: lint/typecheck, 16 unit tests và production build đạt. Cả 6 E2E matrix-layout/workspace-layout/jobs desktop/narrow đạt trên source hiện tại (DB test riêng): chiều cao còn lại, frame cuối sát Hoàn thành, sidebar/resize, scroll ngang, điều hướng ra khỏi Job và workflow Job hiện hữu. Đã xem ảnh sau resize; artefacts disposable tại `scratch/m43-matrix-e2e/`. Không thay DB/API/dependencies.
