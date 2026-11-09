# M22 — Group → Task → Job và form thành viên

Trạng thái: đã triển khai, 2026-11-09; người dùng yêu cầu dừng kiểm thử mở rộng sau khi duyệt giao diện.

## Phạm vi

Theo yêu cầu mới, Task là thực thể chứa nhiều Job, thuộc Group; lượt gửi QC vẫn là Submission. Owner tạo Task và Job, gán Annotator/QC ở Job. Quyền xem Job giữ nguyên theo [kiến trúc](../ARCHITECTURE.md). Task hiển thị cho owner hoặc người có Job được gán trong Task.

## Tích hợp

- T1: thêm bảng tasks và FK ghép group/task của jobs trong feature jobs. Migration tạo Task “Công việc hiện có” cho Job cũ theo nhóm, giữ nguyên assignment, Track và submission; không xóa dữ liệu.
- T2: thêm API list/create Task, bắt buộc taskId khi tạo Job; UI danh sách Task bên trái, Job bên phải (mobile xếp dọc). Form Task và Job/gán người mở trong dialog cùng mẫu tạo nhóm; không đặt form thường trực. Server kiểm tra Task thuộc đúng Group trong transaction.
- T3: dùng lại bộ chọn nhiều tài khoản Annotator/QC từ form tạo nhóm để thêm thành viên; batch nguyên tử, loại trừ tài khoản đã thuộc nhóm và role đối nghịch. Danh sách thành viên gọn, chỉnh role khi cần. Theo phản hồi tiếp theo, chuyển cả quản lý thành viên sang `/groups/[groupId]/members`; trang nhóm chỉ giữ Task/Job và gán người.
- T4: đổi nhãn dashboard cũ từ Task sang lượt gửi QC để tránh đồng nhất hai thực thể; cập nhật tài liệu và fixtures/tests.

## Kiểm chứng

Chạy lint, typecheck, unit, build, E2E trên source hiện tại và integration DB riêng. Kiểm tra nhiều Job/Task, sai Group, owner/member/outsider, rollback và giữ assignment; kiểm tra form bằng keyboard, desktop, mobile và zoom 200%. Không tự áp migration lên DB phát triển trong bước kiểm thử.

## Kết quả và giới hạn kiểm chứng — 2026-11-09

- Đã thêm Group → Task → nhiều Job; API/FK kiểm tra đúng Group và giữ quyền assignment. Migration 0009 đã áp thành công lên PostgreSQL local sau kiểm tra trên DB test riêng.
- Trang nhóm chỉ quản lý Task/Job. Task nằm bên trái, Job bên phải; mobile xếp dọc. Form Task và Job/gán người dùng Dialog. Quản lý thành viên chuyển sang trang riêng và dùng lại bộ chọn tài khoản theo vai trò.
- Lint, typecheck và 23 unit tests đạt trước lần chỉnh UI cuối. Build đạt với Task và route thành viên trước khi chuyển form sang Dialog. Integration: 12/12 đạt, gồm backfill Job cũ, composite FK, quyền, rollback và batch thành viên.
- E2E hành trình Task/Job cơ bản đạt cả desktop/mobile. Lượt mở rộng đã đi qua tạo hai Task/hai Job, đổi Task, refresh và chụp ảnh danh sách/dialog; còn thất bại ở selector test thành viên và dialog khi CSS zoom 200%. Đã chỉnh selector và giới hạn chiều cao dialog; chưa chạy lại sau bản sửa cuối.
- Đã xem ảnh desktop danh sách có dữ liệu và dialog mobile. Người dùng xác nhận giao diện đẹp và yêu cầu không kiểm thử sâu thêm; dừng kiểm thử mở rộng theo yêu cầu. Không coi bộ E2E đầy đủ đã đạt và không nghiệm thu zoom 200% từ lượt thất bại.

## Điều chỉnh form Job — 2026-11-09

Yêu cầu bổ sung: thay frame đầu/cuối bằng số lượng object/frames, thêm placeholder và dùng Select shared. Form dùng schema riêng, kiểm tra số nguyên dương và đổi N frames thành bounds 0…N−1 khi gửi API; giữ contract bounds để tương thích callers hiện có. Thêm object_count nullable và constraint dương qua migration mới; Job cũ giữ null vì chưa biết số lượng. Số lượng object là dữ liệu khai báo, không tự tạo Track hoặc suy diễn phạm vi tồn tại.

Điểm tích hợp: jobs schemas/hook/form, Controller cho Select theo role, DTO đọc và metadata Job. Kiểm chứng: unit cho số lượng/chuyển bounds, integration lưu và đọc số lượng/constraint; lint, typecheck, build và E2E hành trình tạo Job desktop/narrow trên DB test. Không áp migration vào DB dev trong bước kiểm thử.

Kết quả điều chỉnh: hoàn tất 2026-11-09. Lint, typecheck, build, 24 unit tests, 12 integration tests và 6 E2E Job/foundation đạt. Lượt chụp ảnh bổ sung gặp selector khớp nhiều popup đang đóng; đã đổi sang kiểm tra không còn popup mở và tắt animation khi chụp, chạy lại 2 E2E Job desktop/narrow đạt. Đã xem ảnh dialog desktop/mobile, kiểm tra tạo hai Job, refresh, role và zoom trong hành trình hiện có; chưa chạy toàn bộ E2E auth/submission/prototype. Migration 0010 đã áp DB test và DB local thành công sau kiểm chứng, giữ dữ liệu Job cũ.
