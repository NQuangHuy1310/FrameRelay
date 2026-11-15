# M13 — SSE và phục hồi thông báo

Trạng thái: Phase 6; đã triển khai transport cho submission.ready theo M42 ngày 2026-11-11, chưa nghiệm thu hai chiều. Ngày lập: 2026-11-09.

## Mục tiêu và phụ thuộc

M11 đã có notifications transactional, event ID/cursor và submission.ready thật; feedback.ready vẫn phụ thuộc workflow M12; không triển khai business rules trong stream.

Đây là kế hoạch triển khai, chưa phải hành vi hiện có. Tham chiếu [kiến trúc hiện tại](../ARCHITECTURE.md), [yêu cầu MVP](../product/mvp-requirements.md), [decision log](../decisions.md) và [hướng dẫn kiểm thử](../engineering/testing.md).

## Điểm tích hợp

Notification DB là nguồn bền vững; pg signal chỉ chứa ID và được kiểm tra quyền trước phát cho client. Giữ HTTP mutations + SSE + LISTEN/NOTIFY; không thêm Redis/WebSocket.

Các đường dẫn feature/route mới bên dưới là vị trí dự kiến; xác nhận tên và contract trước khi viết code. Không thêm dependency, đổi lockfile hoặc cài skill mới mà chưa có phê duyệt tương ứng.

## T1 — Listener và endpoint SSE

**WHAT:** Một kết nối LISTEN chuyên dụng/process, reconnect/resubscribe; SSE Node runtime có session và recipient authorization, heartbeat, AbortSignal/cleanup, giới hạn kết nối/buffer và chính sách client chậm. Xử lý logout/hết hạn session/thay membership.

**WHERE:** src/features/notifications/server/; src/app/api/notifications/; docs/engineering/realtime.md.

**VERIFY:** Không listener riêng cho mỗi tab/request; client không nhận event người khác hoặc nhóm đã rời; đóng tab thu hồi tài nguyên; không log session/payload nhạy cảm.

## T2 — Replay và cập nhật client

**WHAT:** Subscribe/fetch có cơ chế đóng khoảng trống cạnh tranh, cursor không bỏ sót giao dịch commit muộn, event ID/version, dedup và tải bù durable store. Kết nối EventSource ở boundary nhỏ, invalidate Query đúng phạm vi Inbox/notification/Matrix sau Send to QC/feedback.

**WHERE:** src/features/notifications/hooks/; query keys các feature; src/app/.

**VERIFY:** Ngắt mạng lúc gửi rồi reconnect nhận đủ, không nhân đôi; restart listener/app vẫn tải bù. Không dựa vào sequence cấp ID đơn thuần như bảo đảm thứ tự commit.

## T3 — Kiểm thử lỗi và tải

**WHAT:** Đặt mục tiêu độ trễ/tải theo máy và số người dùng dự kiến trước đo; test hai tài khoản, tách nhóm, reconnect, restart, retry, slow client và cleanup lặp lại. Ghi kết quả đo và giới hạn vận hành.

**WHERE:** tests/integration/; tests/e2e/; plan này; docs/engineering/realtime.md; docs/ARCHITECTURE.md.

**VERIFY:** Thông báo tới đúng người trong ngưỡng đã thống nhất; bounded resources được kiểm chứng, không mất event khi fetch/subscribe chồng thời điểm.

## Điều kiện qua mốc

Hai chiều realtime và recovery đều đạt. Chạy lint/typecheck/unit/build/E2E và DB integration; chỉ lúc này cập nhật tài liệu mô tả SSE đã hoạt động.

Trước nghiệm thu, ghi tại đây file thay đổi, checks đã chạy, kết quả và vấn đề còn lại. Chỉ đánh dấu hoàn tất khi có bằng chứng; không coi việc viết plan là hoàn thành triển khai.

## Task chi tiết trước triển khai — 2026-11-09

Thực hiện tuần tự theo phụ thuộc. Mỗi task dưới đây là một đơn vị kiểm chứng riêng; chỉ commit/push khi người dùng yêu cầu. Task UI/backend chưa kiểm chứng không được đánh dấu xong. Cập nhật bằng chứng ngay dưới bảng khi hoàn tất.

| Task | WHAT | WHERE | VERIFY | Trạng thái |
| --- | --- | --- | --- | --- |
| T1.1 | Listener singleton với reconnect, bounded subscriptions | `features/notifications/server` | Một listener/process; cleanup; reconnect và buffer hữu hạn | Đã triển khai cho submission.ready; xem bằng chứng bên dưới |
| T1.2 | SSE xác thực, heartbeat và kiểm tra lại quyền | `app/api/notifications; features/notifications/server` | Logout/session hết hạn; sai recipient; abort/slow client | Đã triển khai cho submission.ready; xem bằng chứng bên dưới |
| T2.1 | Replay an toàn trước commit muộn và subscribe/fetch race | `features/notifications/server; tests/integration` | Không mất event; dedup; durable recovery | Đã triển khai cho submission.ready; xem bằng chứng bên dưới |
| T2.2 | EventSource và invalidate Query theo phạm vi | `features/notifications/hooks; app` | Hai chiều, offline/reconnect và restart | Đã triển khai cho submission.ready; xem bằng chứng bên dưới |
| T3.1 | Đặt ngưỡng, đo tải và thử sự cố | `tests; docs/engineering/realtime.md` | Độ trễ, tải, cleanup/restart/slow client; ghi giới hạn | Đã đo một chiều; còn restart toàn bộ app và feedback |

## Chuẩn bị trước triển khai — 2026-11-09

M11 đã có durable store và [contract replay](../../src/features/notifications/server/replay-contract.ts). M42 điều chỉnh thứ tự: triển khai SSE/listener/EventSource cho submission.ready trước khi hoàn tất M12; feedback vẫn chờ workflow thật. Người dùng đã xác nhận mục tiêu 10 người/20 tab, ít nhất 95% thông báo trong 2 giây từ commit đến hiển thị UI; offline/restart tải bù, không mất hoặc hiển thị trùng, đúng quyền và tài nguyên hữu hạn. Ghi cấu hình máy, số lượng/tần suất và điều kiện chạy trước khi đo. Chưa đo hoặc nghiệm thu. Xem [decision log](../decisions.md#mục-tiêu-nghiệm-thu-realtime--đã-chốt-2026-11-09).


## Bằng chứng transport một chiều — 2026-11-11

Đã có listener singleton, SSE, client replay/backoff và app invalidation. Thông số vận hành cùng ranh giới tại [realtime](../engineering/realtime.md) và [kiến trúc](../ARCHITECTURE.md#transport-thông-báo-và-desktop). Thay đổi không thêm migration/dependency và giữ writer transactional hiện có.

Integration `notification-stream.test.ts` đạt: cold baseline, replay cursor, một listener/process, terminate/reconnect listener, recipient/role, logout, từ chối stream thứ 9/user và client chậm tự đóng với buffer dưới 18.000 byte (high watermark 16 KiB cộng tối đa một chunk). Unit client kiểm tra dedup, cursor reset, backoff và dừng sau session-ended. E2E kiểm tra sự kiện HTTP thật tới chuông và hàng đợi, desktop/narrow; offline recovery được kiểm tra trong phép đo tải.

Lượt tải 10 tài khoản/20 tab, 27 submission thật/54 cập nhật chuông đã đạt ngưỡng 95% trong 2 giây. Đo từ lúc bắt đầu HTTP request tới khi quan sát chuông đổi số, là cận trên bảo thủ bao gồm transaction/HTTP; không phải timestamp commit được cô lập. Số liệu máy/p95 và phép đo source cuối được ghi cùng bằng chứng M42. Đây là kiểm chứng local development cho submission.ready, không phải SLA production hoặc nghiệm thu feedback hai chiều. Restart process ứng dụng toàn bộ và popup hệ điều hành/đa trình duyệt chưa được nghiệm thu.


Phép đo source cuối 2026-11-11: Apple M3 Pro/12 core/36 GiB, Darwin 25.6.0, Node 24.21.0; Next development server và PostgreSQL test local, mutation tuần tự, 10 tài khoản/20 tab, 27 event/54 lần cập nhật. 54/54 dưới 2 giây, p95 215 ms, tối đa 777 ms theo cận trên HTTP-start → chuông. Thử offline hai tab nhận được lần gửi bổ sung sau reconnect. Artifact local `scratch/m42-load-final.json`; không đưa vào Git. Giữ trạng thái chưa hoàn tất M13 vì chưa có feedback thật và chưa nghiệm thu restart toàn bộ process ứng dụng.
