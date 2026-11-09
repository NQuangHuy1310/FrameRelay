# M31 — Gom component Jobs theo trách nhiệm

Ngày: 2026-11-09. Trạng thái: hoàn tất 2026-11-09.

## Phạm vi và cách thực hiện

Theo yêu cầu tổ chức lại thư mục, gom UI trong `src/features/jobs/components` thành `task`, `forms`, `workspace`, `matrix` và `common`. Trong Matrix, gom toolbar và action vào thư mục riêng. Không thay đổi API, hooks dữ liệu, quyền, schema hoặc giao diện.

- Tách navigation, header, danh sách Job và empty state khỏi container Task; tách form ngưỡng gửi QC khỏi dialog. Component con nhận props, không tạo query hoặc state bản sao.
- Giữ client boundaries, dynamic import Grid và các key hiện có; import trực tiếp module cụ thể, không tạo barrel hoặc wrapper đường dẫn cũ.
- Điểm tích hợp: cập nhật import hai route workspace thuộc app, import nội bộ jobs và link tài liệu đang trỏ tới file được di chuyển.
- Kiểm chứng: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e`; kiểm tra đường dẫn cũ và diff. E2E mặc định tự chạy source hiện tại, workflow đăng nhập cần DB test và cấu hình riêng; ghi rõ phạm vi thực chạy.

Tham chiếu [kiến trúc](../ARCHITECTURE.md) và [hướng dẫn kiểm thử](../engineering/testing.md).

## Kết quả kiểm chứng

- Đã di chuyển 22 file có sẵn vào các thư mục theo trách nhiệm; thêm 7 component con cho Task và form ngưỡng QC. `task-workspace.tsx` giảm từ 154 xuống 60 dòng, dialog ngưỡng từ 85 xuống 43 dòng; giữ markup, class, handlers và điều kiện mount form.
- Cập nhật hai consumer trong app, import nội bộ và các liên kết kiến trúc. Không thêm dependency, barrel hoặc thay đổi DB/API/hooks.
- `pnpm lint`, `pnpm typecheck`, `pnpm build`: đạt.
- `pnpm test`: 28/28 tests, 10 files đạt. Không thêm unit test cho việc di chuyển file và tách JSX giữ nguyên hành vi.
- `AUTH_E2E=1 TEST_DATABASE_URL=<DB test riêng> pnpm test:e2e`: 22 đạt, 6 prototype skip, khoảng 1,1 phút; server source mới tại cổng 3109, DB test cổng 5433. Bao gồm tạo Task/Job, chuyển Task, refresh/breadcrumb, form ngưỡng và workflow QC trên desktop/narrow.
- `git diff --check`, kiểm tra import tương đối và links trong architecture/plan: đạt. Không chạy integration riêng vì không đổi hành vi DB.
- Next dev có cảnh báo `NO_COLOR`/`FORCE_COLOR` và `MaxListenersExceededWarning` trong lượt E2E; không có test thất bại. Không mở rộng phạm vi sang xử lý cảnh báo dev server.

## Bổ sung — QueryError dùng chung

Theo yêu cầu tiếp theo ngày 2026-11-09, chuyển `QueryError` từ Jobs sang [shared molecule](../../src/shared/components/molecules/query-error.tsx), gỡ thư mục `common` rỗng. API nhận lỗi `unknown` tùy chọn, tiêu đề/mô tả/nhãn thử lại tùy chỉnh, callback thử lại tùy chọn và trạng thái đang thử lại. Giữ thông báo mặc định an toàn, không hiển thị Error.message tùy ý. Cập nhật ba consumer Jobs; không đổi API hoặc DB.

Kiểm chứng bổ sung: `pnpm lint`, `pnpm typecheck`, `pnpm test` (28 tests), `pnpm build`, Prettier các file sửa và `git diff --check` đạt. E2E source hiện tại với DB test riêng: `jobs.spec.ts` và `job-error-feedback.spec.ts`, 4/4 đạt trên desktop/narrow (27,1 giây). Không chạy lại toàn bộ E2E hoặc integration cho thay đổi UI này.

## Bổ sung — Toolbar Job gọn hơn

Yêu cầu ngày 2026-11-09: đưa ngưỡng QC và lịch sử lên action bên phải toolbar, dùng icon SlidersHorizontal/History có aria-label và tooltip. Tách tools/summary theo trách nhiệm; toolbar nhận slots, summary bên trái cùng trạng thái frame/ID. Footer chỉ còn action nghiệp vụ hoặc feedback lưu, không dựng vùng rỗng khi owner chỉ xem. Bỏ thông báo đã tải hết ID, giữ trạng thái đang tải/hướng dẫn tải tiếp và lỗi thử lại. Kiểm chứng dự kiến: static checks, unit/build, E2E role actions, Job và feedback desktop/narrow; xem ảnh từ source mới.

Kết quả bổ sung toolbar: lint/typecheck, 28 unit tests, production build và Prettier đạt. E2E Job + feedback: 4/4 đạt desktop/narrow; role actions sau sửa selector tooltip theo data-slot hiện có: 2/2 đạt (28,1 giây), gồm mở/lưu ngưỡng, lịch sử, bàn phím, infinite scroll và vòng QC. Hai lượt role actions trước đó thất bại ở selector role tooltip; bản Base UI hiện có không cung cấp role này. Không coi đây là lượt chạy toàn bộ E2E sau thay đổi. Đã xem ảnh role-actions desktop/narrow: controls góc phải, summary đầu bảng, không tràn ngang và footer thông báo cũ đã gỡ. API/DB không thay đổi nên không chạy integration riêng.

## Bổ sung — Popover ngưỡng QC

Theo yêu cầu tiếp theo 2026-11-09, thay Dialog của JobBatchSettings bằng Popover shared, canh phải theo nút icon, chiều rộng 320px và giới hạn viewport. Giữ form/hook/revision/API hiện có, mount form khi mở để reset nháp khi đóng. Kiểm chứng: lint/typecheck/unit/build, E2E role actions desktop/narrow gồm Escape trả focus, bỏ nháp và lưu ngưỡng.

Kết quả popover: lint/typecheck, 28 unit tests, build và E2E role actions 2/2 desktop/narrow đạt (27,1 giây). E2E xác minh Escape đóng/trả focus, mở lại bỏ nháp, lưu ngưỡng và tiếp tục toàn bộ workflow QC; đã xem ảnh popover narrow. Không chạy lại toàn bộ E2E hoặc integration vì API/DB không đổi.
