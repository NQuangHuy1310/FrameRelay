# M23 — Thành viên nhóm trong dialog

## Phạm vi

Theo yêu cầu ngày 2026-11-09, nút Thành viên nhóm mở dialog tại workspace. URL thành viên cũ chuyển về workspace. Thẻ thành viên hiển thị vai trò, Job được phép xem, Task và bounds frame; owner thêm thành viên ngay trong dialog. Thành viên đã được gán Job không thể đổi vai trò, bị loại hoặc tự rời nhóm; owner luôn được giữ lại.

## Tích hợp

- Giữ ranh giới [kiến trúc](../ARCHITECTURE.md): app ghép DTO groups với contract đọc Job có authorization; groups không import jobs.
- GET nhóm ghép Job theo membership, chỉ dùng Job trong phạm vi actor hiện tại. Không mở rộng quyền đọc Job của thành viên.
- Giữ khóa Group và `hasAssignments` tại membership service/tạo Job để ngăn tranh chấp. Không đổi schema hoặc migration.
- Dialog dùng Base UI rộng tối đa 72rem, cố định header và form thêm, chỉ danh sách cuộn; màn hình nhỏ xếp form dưới danh sách, viewport rất thấp cho thu gọn form. Có focus/Escape và nút đóng tiếng Việt; đổi role gọn trong thẻ, xác nhận trước khi loại thành viên.

## Kiểm chứng

- Lint, typecheck, unit, build.
- Integration DB test: tạo Job thật rồi thử owner loại và thành viên rời; kiểm tra scope dữ liệu Job.
- E2E desktop/narrow: mở/đóng dialog, giữ URL, thêm thành viên, đổi role trước assignment, xem Job và không có thao tác xoá khi đã gán.

## Kết quả

Ngày kiểm chứng: 2026-11-09.

- `pnpm lint`, `pnpm typecheck`, `pnpm test`: đạt; 24 unit tests.
- `TEST_DATABASE_URL=…/framerelay_test pnpm test:integration`: đạt 12/12 trên PostgreSQL test riêng, bao gồm tạo Job thật rồi owner loại/thành viên rời đều trả 409. Contract Job trả tên Task và giữ scope owner/cặp.
- E2E nhóm (`groups.spec.ts`): desktop/narrow đạt trong lượt riêng; mở/đóng bằng Escape, trả focus, giữ URL, đổi role và xác nhận rời nhóm trước assignment.
- E2E Job cuối (`jobs.spec.ts --workers=1 --trace=off --output=/private/tmp/framerelay-m23-scroll`): 2/2 đạt trên desktop/narrow. Đợi animation kết thúc trước đo bounding boxes; cuộn danh sách không đổi vị trí header/form thêm. Nút thêm luôn trong viewport, Job hiển thị đúng metadata, không có chỉnh role/xoá sau assignment; DELETE owner/self trả 409. Đã xem ảnh desktop/narrow.
- Lượt E2E toàn bộ trước đó: 10 đạt, 6 prototype skip, 8 lỗi gồm breadcrumb ngoài phạm vi và artifact bị mất; không coi toàn bộ suite đạt. Các lượt riêng sau dùng output riêng/tắt trace tránh artifact xung đột. Dev log còn hydration mismatch tại PageHeader/Query loading của các trang Group/Job, chưa xử lý trong thay đổi này.
- `pnpm build` cuối: đạt trên source hiện tại.

Không thêm dependency, không đổi migration/schema DB, không commit hoặc push.
