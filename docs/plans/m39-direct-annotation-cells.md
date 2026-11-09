# M39 — Đổi trạng thái Annotation trực tiếp trên ô

Tham chiếu [kiến trúc](../ARCHITECTURE.md). Thay phương án nhập phạm vi thủ công của M37 theo phản hồi người dùng.

## Triển khai

- Bỏ dialog tiến độ/phạm vi và nút chỉnh phạm vi khỏi Matrix. Click hoặc Enter trên ô chưa làm → hoàn thành; ô hoàn thành chưa gửi → chưa làm; ô đã gửi không đổi. QC/editor sửa lỗi tiếp tục workflow riêng.
- Chỉ gửi frame được đánh dấu; không suy frame chưa chọn là hoàn thành và không cần hoàn thành hết ID. Giữ checkbox cuối hàng để hoàn thành toàn bộ ID khi chủ động chọn tất cả; vẫn cho chọn/hoàn tác từng ô. Chỉ checked khi toàn bộ ranges đã hoàn thành/gửi. Cột cuối kèm số frame chờ/đã gửi.
- Dùng API completion có ranges một frame, revision, authorization, activity và ngưỡng/gửi sớm hiện có. Xếp hàng các lần click để không bỏ thao tác khi request trước còn đang lưu; lấy revision mới nhất trong query cache trước mỗi lần ghi. Lỗi dừng hàng đợi và hiển thị feedback hiện có.
- Gỡ mã/API presence đã thêm riêng ở M37; giữ ranges/dữ liệu và action history cũ để đọc log đã lưu. Không sửa DB/migration hoặc dữ liệu local.

## Kiểm chứng

- E2E desktop/narrow: không dialog, click/Enter/toggle, chọn tất cả rồi bỏ chọn một ô, frame xen kẽ, click khi request trước chậm, refresh và gửi/QC đúng frame; frame đã gửi không hoàn tác. Hồi quy role actions/error feedback.
- Unit tổng hợp số frame, integration tiến độ/ranges/quyền/log hiện có; lint/typecheck/build. Ghi rõ check toàn workspace bị ảnh hưởng bởi thay đổi ngoài phạm vi.

Người dùng đã nhắc phải giữ chọn tất cả; khôi phục checkbox toàn ID và bổ sung E2E chọn lẻ + chọn tất cả + bỏ một ô sau chọn tất cả. Không thay đổi chức năng hàng loạt hiện có.


## Kết quả kiểm chứng

- Lint/typecheck và unit cuối đạt (14 tests trong cấu hình workspace hiện tại).
- DB test riêng: `pnpm test:integration`, 15/15 đạt; không đổi domain completion/gửi QC hiện có.
- E2E cuối cho annotation-progress, role-actions và error-feedback: 6/6 đạt desktop/narrow. Bài annotation kiểm tra click xen kẽ lúc request chậm, chọn tất cả rồi bỏ chọn riêng một ô, không dialog và giữ ô đã gửi QC.
- Khi mở rộng Jobs E2E phát hiện fixture legacy ID số 42 không hợp lệ với objectCount=10, kỳ vọng ô mới là Chưa QC thay vì Chưa làm và cleanup thiếu activity/submission. Đã sửa fixture thành legacy-42, cập nhật kỳ vọng và dọn đúng dữ liệu test theo job IDs; đang kiểm chứng lại.

Jobs E2E đã đạt desktop và narrow sau khi dùng UUID hàng cố định và cuộn lại hàng sau đổi vùng frame. Kiểm tra cuối gồm 6 E2E nghiệp vụ đạt và 2 E2E Jobs đạt ở các lượt tương ứng; không khẳng định toàn bộ browser suite đã chạy.

Build production cuối và lint cuối: đạt. Không thêm dependency, không đổi migration hoặc dữ liệu local.
