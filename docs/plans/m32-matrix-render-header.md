# M32 — Giảm cập nhật Matrix và làm rõ header

Ngày: 2026-11-09. Phạm vi: UI Job/QC Matrix, giữ AG Grid Community đã cài.

## Cách triển khai

Theo [kiến trúc](../ARCHITECTURE.md), QC Matrix tiếp tục sở hữu grid và virtualization; Jobs sở hữu hoàn thành ID và selection.

- Giữ `defaultColDef`, row ID và cột hoàn thành ổn định; chỉ cập nhật cột hoàn thành khi dữ liệu/quyền/trạng thái thao tác thay đổi. Không truyền toàn bộ model selection vào cell renderer.
- Không cập nhật selection khi cùng ID/frame; tắt animation hàng khi nối dữ liệu. Giữ rowBuffer 5 và virtualization hai chiều.
- Cột ID spreadsheet giảm từ 100px xuống 64px (min 56px), vẫn ghim trái và resize được theo phản hồi bổ sung.
- Header frame căn giữa, đường chia trọn chiều cao, xen sắc theo nhóm 10 frame; giữ resize và focus bàn phím.
- Không thêm dependency, đổi API, quyền hoặc schema.

## Kiểm chứng

- Lint/typecheck đạt; 28 unit tests đạt.
- Build đầu đạt. Lượt cuối phát hiện type output cũ trong `.next-e2e/dev/types` còn tham chiếu adapter prototype đã gỡ; đã dọn riêng thư mục generated này và chạy lại typecheck/build: đều đạt trên source cuối.
- E2E toàn bộ với DB test riêng: 22 đạt, 6 prototype skip. Có thay đổi ID/renderer trong lúc lượt này chạy; đã chạy lại role actions trên source cuối, desktop/narrow 2/2 đạt.
- Role actions kiểm tra tải thêm 50→100→120 ID, lỗi/retry, DOM hàng/cột hữu hạn và hoàn thành/gửi/QC/sửa/xác nhận. Đã xem ảnh header desktop/narrow: ID gọn, số frame căn giữa và phân cột rõ.
- Prototype keyboard/editor/cuộn/zoom chạy riêng: desktop/narrow 4/4 đạt; adapter tạm đã được harness gỡ.
- Không đổi DB nên không chạy integration. Không đo FPS production hoặc khẳng định mức tăng hiệu năng định lượng. Dev server E2E toàn bộ có cảnh báo listener của Next; các bài vẫn đạt.


## Bổ sung toolbar theo phản hồi — 2026-11-09

- Đưa gửi sớm/báo sửa/xác nhận lên toolbar phải bằng icon có aria-label/tooltip; giữ nguyên điều kiện quyền và disabled.
- Tách trạng thái lưu/lỗi thành `actions/job-matrix-status.tsx`, đặt trước grid; tải thêm/retry nằm trong header. Bỏ toàn bộ footer Matrix và CSS không còn dùng.
- E2E role actions xác nhận nút gửi chỉ có icon trong toolbar, thông báo lưu ở trên và grid là phần tử cuối; E2E feedback kiểm tra Alert ở đầu và các nút vẫn trong viewport.
- Kiểm chứng bổ sung: lint/typecheck/build/Prettier/diff check đạt, 28 unit tests đạt. E2E source mới với DB test riêng: 22 đạt, 6 prototype skip; gồm gửi bằng icon, thông báo phía trên, grid cuối panel và feedback desktop/narrow. Không đổi schema/nghiệp vụ DB nên không chạy lại integration.


### Chỉnh nút gửi — 2026-11-09

Theo phản hồi tiếp: nút gửi primary 44px với icon Send, chữ Gửi QC và số ID chờ gửi thay icon đơn; giữ disabled theo busy/doneCount. Bỏ hoàn toàn thông báo lưu thành công, giữ pending/lỗi. Cập nhật E2E để chờ trạng thái checkbox/server và xác nhận không có thông báo thành công.

Kiểm chứng chỉnh nút gửi: 28 unit tests đạt; E2E đầu có 2 lỗi selector sau khi đổi accessible name của nút, đã đồng bộ selector và chạy lại source cuối: 4/4 role actions/feedback desktop/narrow đạt. Đã xem ảnh desktop: nút Gửi QC có nhãn/số ID, không còn thông báo lưu thành công hoặc footer Matrix. Lint/typecheck/build cuối chạy sau E2E và đều đạt.
