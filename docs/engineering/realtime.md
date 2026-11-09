# Contract thông báo và realtime

Hiện có durable notifications, HTTP list/mark-read và contract replay. Chưa có endpoint SSE, listener thường trực hoặc EventSource. Lựa chọn transport vẫn là HTTP mutations + SSE + PostgreSQL LISTEN/NOTIFY theo [stack](technology-stack.md).

## Store và transaction hiện có

- Submission lưu notification và activity trong cùng transaction. `pg_notify` chỉ chứa ID, PostgreSQL giao sau commit; rollback không để lại event/log/cursor bền vững.
- Counter riêng theo recipient được update dưới row lock tới commit. Các event cùng recipient vì vậy có cursor theo commit order; không dùng sequence toàn cục làm bảo đảm commit. ID UUID của event giữ ổn định, payload store/event công khai có version 1.
- HTTP list/mark-read và replay xác thực session, recipient, membership và role/assignment mới nhất. Role bị thu hồi không tiếp tục đọc được qua cache quyền server. Mark-read lặp lại giữ thời điểm lần đầu.
- Query keys jobs/submissions/notifications là modules thuần; chưa có invalidate theo stream. Không gửi notification mỗi lần sửa ô theo mặc định.

## Contract replay hiện có

[readNotificationsAfter](../../src/features/notifications/server/replay-contract.ts) nhận headers session và `{after, limit}`, tối đa 50 event/lần. Nó chụp watermark đã commit theo recipient rồi đọc `after < cursor <= watermark` tăng dần, có kiểm tra quyền trong query.

Kết quả gồm `events`, `cursor`, `hasMore`. Nếu còn trang thì cursor là event cuối; nếu hết trang thì cursor tiến tới watermark, kể cả các event đã mất quyền đọc. Cursor vượt watermark trả 409 để caller tải lại từ đầu. Event version 1 gồm ID/cursor/kind/groupId/jobId/submissionId, không chứa session hoặc nội dung log. Contract này chưa tự đóng race fetch/subscribe; transport phải đăng ký trước, drain store và xử lý tín hiệu/reconnect thích hợp.

## Yêu cầu cho transport chưa triển khai

- Một listener chuyên dụng/process, reconnect/resubscribe; không tạo listener riêng cho browser/request.
- SSE xác thực session/recipient, kiểm tra lại logout/hết hạn/role và membership; bounded connections/buffers, heartbeat, cancellation và cleanup cho client chậm/đóng tab.
- Subscribe/fetch phải khép khoảng trống cạnh tranh; cursor tải bù, dedup, reconnect và restart không làm mất event hợp lệ. DB là nguồn bền vững, NOTIFY không thay thế store.
- EventSource nhỏ ở client, invalidate TanStack Query theo scope; business rules vẫn ở feature service.
- Đo tải/độ trễ trên máy và mục tiêu đã thống nhất; test hai chiều, tách nhóm, offline/reconnect, restart, retry, slow client và cleanup. Mục tiêu đã xác nhận: 10 người/20 tab, ít nhất 95% thông báo hiển thị trong 2 giây kể từ commit; ghi cấu hình máy và tải phát sinh trước phép đo. Chưa đo/nghiệm thu.
