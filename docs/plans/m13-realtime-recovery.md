# M13 — SSE và phục hồi thông báo

Trạng thái: Phase 6; chưa bắt đầu. Ngày lập: 2026-11-09.

## Mục tiêu và phụ thuộc

M11–M12 đã có notifications transactional, event ID/cursor và hai hành động gửi thực; không triển khai business rules trong stream.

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
| T1.1 | Listener singleton với reconnect, bounded subscriptions | `features/notifications/server` | Một listener/process; cleanup; reconnect và buffer hữu hạn | Chưa bắt đầu |
| T1.2 | SSE xác thực, heartbeat và kiểm tra lại quyền | `app/api/notifications; features/notifications/server` | Logout/session hết hạn; sai recipient; abort/slow client | Chưa bắt đầu |
| T2.1 | Replay an toàn trước commit muộn và subscribe/fetch race | `features/notifications/server; tests/integration` | Không mất event; dedup; durable recovery | Chưa bắt đầu |
| T2.2 | EventSource và invalidate Query theo phạm vi | `features/notifications/hooks; app` | Hai chiều, offline/reconnect và restart | Chưa bắt đầu |
| T3.1 | Đặt ngưỡng, đo tải và thử sự cố | `tests; docs/engineering/realtime.md` | Độ trễ, tải, cleanup/restart/slow client; ghi giới hạn | Chưa bắt đầu |

## Chuẩn bị trước triển khai — 2026-11-09

M11 đã có durable store và [contract replay](../../src/features/notifications/server/replay-contract.ts), chưa có SSE/listener/EventSource. Chờ hoàn tất M12. Người dùng đã xác nhận mục tiêu 10 người/20 tab, ít nhất 95% thông báo trong 2 giây từ commit đến hiển thị UI; offline/restart tải bù, không mất hoặc hiển thị trùng, đúng quyền và tài nguyên hữu hạn. Ghi cấu hình máy, số lượng/tần suất và điều kiện chạy trước khi đo. Chưa đo hoặc nghiệm thu. Xem [decision log](../decisions.md#mục-tiêu-nghiệm-thu-realtime--đã-chốt-2026-11-09).
