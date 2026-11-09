# M33 — Giới hạn cập nhật khi hoàn thành ID

Ngày: 2026-11-09. Theo [kiến trúc](../ARCHITECTURE.md), Jobs sở hữu workflow, QC Matrix sở hữu hiển thị AG Grid.

## Nguyên nhân và cách sửa

- `busy` tạo lại toàn bộ rows, gồm object kết quả frame chưa QC. Query refetch cũng dựng object hàng/ô mới mặc dù dữ liệu không đổi.
- Cột hoàn thành nhận snapshot toàn cục qua columnDefs; mỗi pending/result tạo lại columnDefs của cả bảng.
- Giữ structural sharing hàng/ô theo ID bằng `replaceEqualDeep` từ TanStack Query đã cài; không cho busy của Annotator ảnh hưởng rows frame.
- Cột hoàn thành ổn định, valueGetter đọc snapshot mới nhất từ ref được đồng bộ trong layout effect; refresh riêng cột completion và so sánh các giá trị ảnh hưởng giao diện. Memo renderer bỏ cập nhật props AG Grid không liên quan.
- Giữ khóa các checkbox khi mutation đang chạy, chỉ checked theo dữ liệu server. Tự gửi có thể đổi nhiều trạng thái; các checkbox liên quan vẫn cập nhật. Giữ refetch/quyền/revision/transaction.

## Kiểm chứng

Unit kiểm tra identity hàng/ô sau hoàn thành một ID, sửa một frame, thêm ID và đổi vùng. Browser giữ lại frame DOM và theo dõi mutation ở vùng frame trong lúc tick (pending và server result); tiếp tục workflow hoàn thành/gửi/sửa/xác nhận và feedback lỗi trên desktop/narrow. Chạy lint/typecheck/unit/build và E2E từ source mới. Không đổi DB nên không chạy integration riêng.

## Phát hiện bổ sung

Dòng pending phía trên grid làm thay đổi chiều cao vùng cuộn khi hoàn thành ID; trạng thái này chuyển vào nhãn checkbox. Pending của gửi/sửa vẫn ở đầu, lỗi vẫn có Alert. Lượt browser đầu: jobs và feedback desktop/narrow đạt; role actions không chạy được probe vì selector container cũ không còn trong AG Grid 36. Đã sửa probe theo `.ag-grid-viewport`, chỉ đếm thay đổi ở ô frame, và chạy lại.


## Kết quả kiểm chứng

- Unit structural sharing: 3 bài mới đạt; tổng 31 unit tests đạt.
- Browser lượt sau sửa probe: role actions và feedback desktop/narrow 4/4 đạt. Probe xác nhận không có childList/characterData mutation của frame và các frame DOM giữ kết nối trong lúc hoàn thành ID. Jobs desktop/narrow đã đạt trong lượt trước; không coi đây là một lượt 6/6 duy nhất.
- Không đo FPS hoặc số lần hàm React được gọi. Khóa checkbox khác khi request pending vẫn cập nhật cột completion; tự gửi theo ngưỡng có thể đổi nhiều checkbox theo dữ liệu server.
- Kiểm tra source cuối sau E2E: lint/typecheck/31 unit tests/build/Prettier/diff check đều đạt. Không đổi DB nên không chạy integration riêng.


## Bỏ dòng pending chung — 2026-11-09

Theo phản hồi còn giật khi gửi/lưu, bỏ toàn bộ dòng Đang lưu thay đổi phía trên grid. Giữ pending checkbox; gửi/sửa/xác nhận đổi icon thành spinner cùng kích thước và có aria-busy/reduced motion. E2E giữ request gửi để kiểm tra pending: không có dòng trạng thái và bounding box grid không đổi.

Static checks cho bản bỏ pending chung: lint/typecheck/31 unit tests/build/Prettier/diff check đạt. Không đổi DB/API hoặc điều kiện disabled của action.
E2E source cuối: role actions/feedback desktop/narrow 4/4 đạt, bao gồm request gửi giữ chờ, nút aria-busy, không có dòng Đang lưu thay đổi và bounding box grid giữ nguyên.
