# M42 — Hàng đợi công việc và thông báo trình duyệt

Trạng thái: **Đề xuất để người dùng duyệt; chưa triển khai**. Ngày lập: 2026-11-10.

## Mục tiêu

Hàng đợi trả lời “tôi cần xử lý việc gì”; thông báo trả lời “vừa có thay đổi gì”. Người dùng chuyển sang ứng dụng khác vẫn có thể được nhắc, có lịch sử xem lại nếu bỏ lỡ. Đọc thông báo không làm hoàn thành công việc.

Tham chiếu [kiến trúc hiện tại](../ARCHITECTURE.md), [contract realtime](../engineering/realtime.md), [M13](m13-realtime-recovery.md), [backend](../engineering/backend.md), [design system](../engineering/design-system.md) và [kiểm thử](../engineering/testing.md).

## Hiện trạng đã đối chiếu source

- [Inbox](../../src/features/submissions/components/inbox-page.tsx) gồm Cần tôi kiểm tra/Tôi đã gửi, mặc định mọi trạng thái; mỗi dòng là một submission, mới nhất trước.
- [Reader](../../src/features/submissions/server/read-service.ts) lọc theo người được gán và status submission; chưa tổng hợp công việc còn lại từ ô Matrix.
- [Thông báo](../../src/features/notifications/hooks/use-notifications.ts) dùng HTTP/refetch qua TanStack Query. Chưa có long polling, SSE, service worker hoặc Web Push.
- Store notification và [replay](../../src/features/notifications/server/replay-contract.ts) đã có; SSE/LISTEN thường trực thuộc M13, chưa triển khai.
- QC/sửa/xác nhận theo ô đã có; full feedback/resubmission của M12 chưa hoàn chỉnh. Không thể coi mọi submission pending là còn việc QC, hoặc coi không còn việc QC là submission accepted.
- Workspace có thay đổi M41 chưa commit. Triển khai sau phải giữ các thay đổi đó, không khôi phục file về HEAD.

## Phương án đề xuất để duyệt

### 1. Hàng đợi theo Job, lịch sử theo lượt gửi

Đổi nhãn điều hướng/trang thành **Công việc của tôi**. Giữ URL Inbox hiện có để bảo toàn liên kết. Một Job xuất hiện một dòng trong mỗi bộ lọc, dù được gửi nhiều đợt; mở rộng để xem từng lượt gửi và phạm vi.

| Người dùng | Mặc định | Thông tin chính | Hành động |
| --- | --- | --- | --- |
| QC được gán | Cần QC | Job, Task/nhóm, Annotator, số ô cần QC lần đầu, số ô chờ xác nhận sửa, thời gian chờ | Mở Job và định vị phần cần xử lý |
| Annotator được gán | Cần sửa | Job, QC, số ô lỗi chưa báo sửa, thời gian chờ | Mở Job tại phần cần sửa |
| Annotator được gán | Đã gửi | Các lượt gửi và trạng thái hiện có | Mở chi tiết lượt gửi |

Các bộ lọc luôn xét assignment của từng Job, kể cả tài khoản có vai trò khác nhau giữa các nhóm. Owner không thuộc cặp không có việc cá nhân cho Job đó; tiếp tục xem toàn bộ qua Groups/Overview.

- Lọc nhóm/Task/Job và tìm tên; badge đếm **Job cần hành động**, không đếm notification hay tổng submission. Nếu bộ lọc kết hợp nhiều loại, đếm Job phân biệt.
- Ưu tiên việc chờ lâu nhất; thời điểm chờ lấy từ hành động tạo việc tương ứng. Nếu lịch sử chưa đủ dữ liệu xác định thì dùng thời điểm gửi và ghi nhãn đúng nghĩa, không suy diễn.
- Cần QC: ô thuộc phạm vi đã gửi, được phép xử lý, chưa có kết quả review hoặc review pending; thêm ô resolution fixed cần QC xác nhận.
- Cần sửa: ô thuộc phạm vi hiện được phép sửa, có lỗi và resolution open. fixed là chờ QC xác nhận; verified không còn trong Cần sửa.
- Một Job có thể đồng thời có ô cần QC và ô cần Annotator sửa. Không tạo một trạng thái tổng duy nhất làm mất thông tin này.
- Phạm vi tồn tại, ô chưa gửi và ô chưa có bản ghi phải được phân biệt. Tính từ submission ranges và ô thưa; không dựng tích object × toàn bộ frame vào bộ nhớ.
- Hết việc thì Job rời bộ lọc tương ứng; giữ nguyên submission, lịch sử, mã lỗi và trạng thái nghiệp vụ. Không tự chốt accepted hoặc triển khai ngầm phần M12 còn thiếu.
- Điểm đến chính là Matrix Job hiện có, có scope/định vị; không chỉ dẫn tới trang chi tiết submission chỉ đọc. Backend kiểm tra lại phạm vi và quyền, không tin scope URL.

Đây là **đề xuất contract hàng đợi mới**, cần được duyệt trước khi triển khai, đặc biệt việc Annotator theo dõi lỗi open ngay trong luồng QC hiện tại.

### 2. Chuông thông báo gọn, có lịch sử

- Giữ chuông header M41; mỗi item gồm người thực hiện, hành động, tên Job, Task/nhóm phụ, thời gian và chưa đọc. Ví dụ: “Minh vừa gửi thêm phần cần QC trong Job A”.
- Badge chuông chỉ đếm notification chưa đọc. Không trình bày một bảng công việc thứ hai trong chuông.
- Nhấn item mở đúng ngữ cảnh và đánh dấu đã đọc; giữ nút đánh dấu riêng. Chỉ đóng popup/notification hệ thống không đánh dấu đã đọc.
- `/notifications` tiếp tục là lịch sử sự kiện. Trạng thái hiện tại của Job không được viết lại thành nội dung lịch sử sự kiện cũ.
- Chỉ gửi thông báo về hành động bàn giao có ý nghĩa. Giai đoạn đầu nối `submission.ready` đang phát sinh thật; `feedback.ready` chỉ bật khi workflow feedback thật được triển khai và kiểm chứng ở M12.
- Không gửi mỗi lần ghi ô, tick hoàn thành hoặc đổi mã lỗi. Việc gom nhiều thông báo hệ thống không xóa/gộp mất các bản ghi bền vững.

### 3. SSE và thông báo ngoài app trước, Web Push sau

**Đợt A — đề nghị làm trước:** thực hiện phần transport M13 cho sự kiện hiện có; thêm Notifications API cho desktop khi vẫn còn tab app. Giữ HTTP mutations + SSE + PostgreSQL LISTEN/NOTIFY như quyết định hiện hành. Không cần triển khai một hệ thống long polling song song.

- Nút “Bật thông báo trình duyệt” trong cài đặt thông báo; chỉ hỏi quyền khi người dùng bấm. Hiển thị rõ chưa bật/đã bật/bị chặn/không hỗ trợ.
- Có nút gửi thử; tùy chọn bật/tắt theo tài khoản trên trình duyệt hiện tại. Từ chối quyền không cản trở sử dụng app.
- Đang xem đúng Job ở tab có focus: cập nhật dữ liệu, không hiện thêm thông báo hệ thống. Tab bị ẩn hoặc cửa sổ mất focus: hiện thông báo khi được cấp quyền.
- Chọn một tab đại diện phát thông báo hệ thống, phối hợp giữa các tab và dedup theo event ID. Tab đại diện đóng phải có tab khác tiếp quản; các tab vẫn cập nhật dữ liệu của mình.
- Gom các sự kiện cùng Job trong cửa sổ đề xuất 3 giây thành một thông báo hệ thống, vẫn giữ mọi item trong chuông. Một notification click mở đúng Job; nhiều lượt thì mở danh sách scope của Job.
- Lần tải đầu chỉ đồng bộ chuông, không phát lại lịch sử thành popup. Reconnect tải bù đầy đủ vào chuông; đề xuất chỉ nhắc gộp các sự kiện mới tối đa 5 phút, không bắn dồn toàn bộ lịch sử.
- SSE lỗi: hiển thị trạng thái mất kết nối, reconnect/backoff; HTTP refetch khi focus và nút tải lại vẫn dùng được. Không hứa nhận thông báo khi máy ngủ hoặc tab bị hệ điều hành đình chỉ.
- Dữ liệu hàng đợi được làm mới khi có sự kiện gửi QC, sau mutation trong tab, khi focus và khi tải lại. Thay đổi ô từ người khác **chưa có notification event**: dùng refetch có giới hạn khi trang hàng đợi đang hiển thị, đề xuất mỗi 30 giây; không gọi đây là realtime theo ô. Tách khỏi việc phát thông báo hệ thống.
- Cần HTTPS khi triển khai; localhost là môi trường kiểm thử riêng. Đợt A ưu tiên trình duyệt desktop; xác minh thực tế Chrome/Edge/Safari theo môi trường sử dụng.

**Đợt B — tùy chọn nếu cần nhận sau khi đóng tab:** Web Push + service worker, subscription theo thiết bị/tài khoản, delivery từ server có retry, dọn endpoint hết hạn, hủy liên kết khi logout/đổi tài khoản, kiểm tra quyền tại lúc gửi và lúc mở.

Đợt B cần duyệt riêng việc sử dụng push service do trình duyệt cung cấp, khả năng truy cập mạng, HTTPS và dependency gửi Web Push nếu cần. Không mặc định cần Firebase. Delivery lấy notification đã commit làm nguồn, có trạng thái thử lại bền vững; không chỉ dựa vào LISTEN hay tab đang mở. Không hứa exactly-once popup hoặc giao ngay khi thiết bị offline/Focus mode bật.

Tài liệu nền: [Notifications API](https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API/Using_the_Notifications_API), [Push API](https://developer.mozilla.org/en-US/docs/Web/API/Push_API). Notifications API là lớp hiển thị; SSE và Web Push là các cách nhận dữ liệu với vòng đời khác nhau.

## Điểm tích hợp và ranh giới

- `features/submissions`: sở hữu danh sách lượt gửi, phạm vi và orchestration đọc hàng đợi. Contract đọc hẹp với `jobs`/`qc-matrix` để lấy assignment và tổng hợp việc còn lại; không deep-import repository/schema riêng của feature khác.
- `features/notifications`: store, quyền recipient, replay, SSE và browser notification preferences/dedup. Không sở hữu quy tắc xác định ô cần QC/sửa.
- `app`: route adapters và client composition nối stream với query keys từng feature; shared không import feature. Dùng slot của AppShell hiện có.
- Query hàng đợi có cursor, giới hạn trang và user/scope trong query key; tổng badge lấy server theo cùng quyền và bộ lọc, không đếm từ một trang dữ liệu.
- M13 là nơi thực hiện listener/SSE/recovery và nghiệm thu tải; M42 dùng lại kết quả đó. Ghi rõ điều chỉnh thứ tự M13: có thể làm transport cho submission.ready trước khi hoàn thành M12; nghiệm thu hai chiều feedback vẫn phụ thuộc M12.
- Không viết schema/migration trong đợt lập kế hoạch. Khi triển khai nếu cần index hoặc persistence mới, đọc Postgres skill, nêu migration và kiểm tra DB test riêng; không sửa migration đã áp dụng.

## Các bước triển khai sau khi duyệt

| Task | WHAT | WHERE | VERIFY |
| --- | --- | --- | --- |
| T1 | Chốt contract việc cần QC/sửa, scope, đếm và thứ tự; làm mẫu giao diện với fixture ghi rõ | submissions, docs/decisions, yêu cầu MVP | Ví dụ nhiều lượt/Job, ô chưa QC, open/fixed/verified, vai trò theo nhóm; người dùng xem và duyệt mẫu trước khi nối đầy đủ |
| T2 | Query tổng hợp hữu hạn và màn Công việc của tôi, giữ lịch sử lượt gửi | submissions, contracts jobs/qc-matrix, app Inbox | Không đếm trùng/đếm từ trang hiện tại; đúng quyền; tìm/lọc/phân trang; mở đúng phần Matrix; hết việc không đổi status lượt |
| T3 | Làm gọn chuông, semantics đọc và điều hướng | notifications, app composition | Badge chưa đọc độc lập số việc; giữ lịch sử; đóng popup không mark-read; không làm mất M41 |
| T4 | Thực hiện listener/SSE/recovery theo M13, nối invalidation và refetch hàng đợi | M13, notifications, app, query keys | Commit/rollback, race subscribe/replay, reconnect/restart, expiry/logout, recipient và tài nguyên hữu hạn |
| T5 | Quyền trình duyệt, thông báo desktop, gom sự kiện/dedup nhiều tab | notifications browser hooks/components | Tab nền/mất focus, bật/tắt/từ chối, cùng Job, account switch, replay không spam, click đúng quyền |
| T6 | Nghiệm thu và đồng bộ tài liệu | tests, architecture/realtime/testing, M13/M42 | Checks dưới đây, ghi bằng chứng và giới hạn thật; không đánh dấu xong trước kiểm chứng |

Thực hiện tuần tự; T4/T5 có thể phục vụ submission.ready dù M12 chưa hoàn tất. Không ghi hai chiều đã đạt chỉ bằng fixture feedback. Đợt B được tách task chi tiết sau khi người dùng chọn phạm vi.

## Tiêu chí nghiệm thu

1. Một Job được gửi ba lần: hàng đợi mặc định có một dòng Job với số việc đúng; lịch sử vẫn có ba lượt và ba sự kiện gửi thật.
2. Đọc hết chuông không làm mất việc; hoàn tất phần QC không tự đánh dấu thông báo đã đọc hoặc tự accepted lượt gửi.
3. Ô chưa QC, ô lỗi open, fixed và verified chuyển đúng bộ lọc, không mất mã lỗi; cùng Job có thể có việc ở hai phía.
4. Owner/cặp/thành viên khác, nhiều nhóm và quyền bị thu hồi không lộ dữ liệu hoặc sự kiện; account switch không phát thông báo của tài khoản cũ.
5. Nhiều tab: một thông báo hệ thống cho một sự kiện/nhóm sự kiện, chuông và hàng đợi không nhân bản; tab đại diện đóng vẫn tiếp tục được.
6. Offline/reconnect/restart: chuông tải bù đủ, không phát dồn lịch sử. Lỗi SSE có trạng thái rõ và vẫn tải lại bằng HTTP.
7. Đo M13 trên 10 người/20 tab: ít nhất 95% sự kiện mới hiển thị trong app trong 2 giây từ commit, ghi máy/tải/điều kiện đo. Đo riêng thông báo hệ thống trên thiết bị không chặn notification; không gán SLA này cho Focus mode, offline hoặc Web Push.
8. UI desktop/narrow, bàn phím, focus, sáng/tối, empty/loading/error và dữ liệu cũ khi tải thêm lỗi được kiểm chứng.
9. Chạy `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`; integration trên DB test riêng khi thay query/DB; E2E source hiện tại với hai tài khoản. Notification hệ thống cần kiểm tra thủ công ngoài browser automation; fixture không thay bằng chứng sự kiện thật.

## Những lựa chọn cần người dùng duyệt

- Đổi Hàng đợi QC thành Công việc của tôi, gom theo Job, mặc định Cần QC/Cần sửa theo assignment; lịch sử vẫn theo lượt gửi.
- Dùng trạng thái ô để xác định việc hiện tại, không chờ full feedback M12 và không tự đóng submission.
- Đợt A trước (còn mở tab) hay thêm Đợt B (đã đóng tab). Khuyến nghị Đợt A trước để nghiệm thu nền tảng và trải nghiệm, sau đó Đợt B nếu thói quen làm việc yêu cầu.
- Mặc định chỉ hiện thông báo hệ thống khi không xem đúng Job; gom 3 giây và giới hạn nhắc lại sau reconnect 5 phút. Đây là giá trị đề xuất, chưa phải quyết định đã chốt.

## Kiểm chứng lần lập kế hoạch

Chỉ thay tài liệu, chưa thay source, dependency, DB hay khởi chạy dịch vụ. Kiểm chứng whitespace và liên kết nội bộ được thực hiện khi bàn giao kế hoạch; các kiểm thử runtime ở trên là yêu cầu cho triển khai, chưa chạy cho M42.
