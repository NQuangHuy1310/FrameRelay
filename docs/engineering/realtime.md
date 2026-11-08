# Realtime contract cho giai đoạn nghiệp vụ

Chưa có endpoint SSE trong foundation. Đây là contract cần đáp ứng khi triển khai, theo lựa chọn SSE + HTTP mutations + PostgreSQL LISTEN/NOTIFY trong [stack](technology-stack.md).

- Lưu notification trong cùng transaction nghiệp vụ; NOTIFY được giao sau commit. DB là nguồn tải bù, payload signal chỉ chứa ID.
- Một listener chuyên dụng/process, reconnect/resubscribe; không listener riêng/browser.
- Xác thực stream và người nhận ở server; xử lý session hết hạn/logout/membership đổi.
- Event ID, payload version, dedup, replay reconnect và khoảng trống fetch/subscribe.
- Heartbeat, AbortSignal, cleanup, buffer/connection limits và client chậm.
- Invalidate TanStack Query theo phạm vi Send to QC/Send feedback; không thông báo từng lần sửa ô mặc định.
- Service/database kiểm soát revision và idempotency.
- Test hai tài khoản/tách nhóm; mất mạng/reconnect; restart app/listener; retry; conflict; client chậm/đóng tab. Chọn mục tiêu tải từ nhu cầu rồi đo.

## Durable store đã triển khai

Notifications hiện có schema và writer dùng transaction của bên gọi. Counter theo recipient được update dưới row lock giữ tới commit; event của cùng recipient vì vậy có thứ tự cursor theo commit. Rollback không để lại event và không tăng cursor bền vững. Signal pg_notify chỉ chứa ID, không chứa payload hoặc session. Activity writer độc lập với transport. Chưa có HTTP read/SSE/listener hoặc client realtime; các yêu cầu phía trên vẫn cần được triển khai ở các task tương ứng.
