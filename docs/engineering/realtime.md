# Contract thông báo và realtime

Hiện có durable notifications, HTTP list/mark-read, replay, endpoint SSE/listener thường trực và EventSource cho `submission.ready`. Workflow thật chưa phát sinh `feedback.ready`; chưa nghiệm thu realtime hai chiều. Lựa chọn transport vẫn là HTTP mutations + SSE + PostgreSQL LISTEN/NOTIFY theo [stack](technology-stack.md).

## Store và transaction hiện có

- Submission lưu notification và activity trong cùng transaction. `pg_notify` chỉ chứa ID, PostgreSQL giao sau commit; rollback không để lại event/log/cursor bền vững.
- Counter riêng theo recipient được update dưới row lock tới commit. Các event cùng recipient vì vậy có cursor theo commit order; không dùng sequence toàn cục làm bảo đảm commit. ID UUID của event giữ ổn định, payload store/event công khai có version 1.
- HTTP list/mark-read và replay xác thực session, recipient, membership và role/assignment mới nhất. Role bị thu hồi không tiếp tục đọc được qua cache quyền server. Mark-read lặp lại giữ thời điểm lần đầu.
- Query keys jobs/submissions/notifications là modules thuần; app runtime invalidate theo scope stream. Không gửi notification mỗi lần sửa ô theo mặc định.

## Contract replay hiện có

[readNotificationsAfter](../../src/features/notifications/server/replay-contract.ts) nhận headers session và `{after, limit}`, tối đa 50 event/lần. Nó chụp watermark đã commit theo recipient rồi đọc `after < cursor <= watermark` tăng dần, có kiểm tra quyền trong query.

Kết quả gồm `events`, `cursor`, `hasMore`. Nếu còn trang thì cursor là event cuối; nếu hết trang thì cursor tiến tới watermark, kể cả các event đã mất quyền đọc. Cursor vượt watermark trả 409 để caller tải lại từ đầu. Event version 1 gồm ID/cursor/kind/groupId/jobId/submissionId, không chứa session hoặc nội dung log. Transport đăng ký listener trước baseline/replay, drain store sau wake/reconnect. NOTIFY đến trong khi drain đặt dirty để đọc tiếp; reconnect dùng cursor bền vững.

## Transport hiện có và giới hạn

- Một listener chuyên dụng/process, reconnect/resubscribe; không tạo listener riêng cho browser/request.
- SSE xác thực session/recipient, kiểm tra lại logout/hết hạn/role và membership; bounded connections/buffers, heartbeat, cancellation và cleanup cho client chậm/đóng tab.
- Subscribe/fetch phải khép khoảng trống cạnh tranh; cursor tải bù, dedup, reconnect và restart không làm mất event hợp lệ. DB là nguồn bền vững, NOTIFY không thay thế store.
- EventSource nhỏ ở client, invalidate TanStack Query theo scope; business rules vẫn ở feature service.
- Đo tải/độ trễ trên máy và mục tiêu đã thống nhất; test hai chiều, tách nhóm, offline/reconnect, restart, retry, slow client và cleanup. Mục tiêu đã xác nhận: 10 người/20 tab, ít nhất 95% thông báo hiển thị trong 2 giây kể từ commit; ghi cấu hình máy và tải phát sinh trước phép đo. Chưa nghiệm thu hai chiều. Phép đo một chiều và giới hạn thực tế được ghi tại kế hoạch M13/M42.


Cấu hình đang dùng: một pg Client LISTEN hai kênh/process, tối đa 128 stream và 8/user/process, buffer 16 KiB/stream, replay 50 event/trang, heartbeat/recheck 15 giây, listener timeout 5 giây và backoff 0,5–30 giây. Client backoff 1–30 giây, watchdog 45 giây. `runtime` không khai báo trong route vì Cache Components dùng Node mặc định và từ chối segment config này. Đóng/abort/consumer chậm dọn subscription; không subscriber thì đóng pg Client. Logout được phát hiện khi drain/heartbeat; cookie đổi tài khoản được client xác minh lại bằng Better Auth trước xử lý event, khi focus và định kỳ 15 giây.

Cold start chỉ lấy watermark và invalidate chuông; reconnect replay đủ event hợp lệ theo cursor. Desktop chỉ xét `submission.ready` không quá 5 phút, gom cùng Job 3 giây; không phát mọi replay thành popup. Web Locks/BroadcastChannel phối hợp tab; dedup popup local không thay notification DB hoặc mark-read. Tham khảo chính thức [Notifications API](https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API/Using_the_Notifications_API) và [Web Locks](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API).

## Đồng bộ dữ liệu Job

[Activity writer](../../src/features/activity/server/write-contract.ts) gọi [contract Job](../../src/features/jobs/server/change-contract.ts) trong transaction ghi. Kênh `framerelay_job_changes` mang phạm vi nhận (`annotator` hoặc `all`) và UUID Job; rollback, retry không đổi và GET Matrix không phát tín hiệu. Listener gom theo Job trong 50 ms và đọc người nhận một lần mỗi lần định tuyến. Tiến độ chưa gửi QC chỉ tới Annotator được gán; phạm vi `all` thắng khi gom cùng Job. Với phạm vi `all`, owner còn membership và cặp được gán còn đúng role nhận SSE `job-changed` với `{version: 1, jobId}`. Lỗi đọc người nhận ghi log và bỏ tín hiệu. Khi hàng chờ vượt 256 Job, listener phát `job-sync` để các tab tải lại phạm vi đang mở.

SSE gửi `job-sync` với `{version: 1}` khi listener sẵn sàng, kể cả sau reconnect. Hai event Job không có SSE ID và không thay đổi cursor replay. DB nghiệp vụ là nguồn bền vững. Các API kiểm tra lại session và quyền trước khi trả dữ liệu.

[Runtime Job](../../src/app/job-sync-controller.ts) chờ 300 ms sau tín hiệu đầu, gom Job Matrix/lịch sử/lượt gửi với tối thiểu 1 giây giữa các đợt, hàng đợi/badge tối thiểu 2 giây. Tab ẩn chỉ giữ tín hiệu. Query đang tải hoặc nối trang chạy xong trước khi được làm mới. Nếu nối trang lỗi, giữ thông báo thử lại và chạy lượt làm mới sau khi tải trang thành công. Matrix polling 60 giây và Inbox polling 30 giây khi tab hiện. Khi kênh Job chưa sẵn sàng hoặc SSE gián đoạn, runtime làm mới các query đang mở theo nhịp 10 giây. Tín hiệu Job không vào chuông hoặc desktop notification.
