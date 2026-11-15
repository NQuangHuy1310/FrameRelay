# M42 — Hàng đợi công việc và thông báo trình duyệt

Trạng thái: **Đang triển khai T2–T6, Đợt A; người dùng yêu cầu tiếp tục ngày 2026-11-11**. Ngày lập: 2026-11-10.

Yêu cầu tiếp tục ngày 2026-11-11 sau bàn giao mẫu cho phép nối T2–T6 theo hướng T1. Thực hiện Đợt A trước, dùng các giá trị 3 giây/5 phút/30 giây trong kế hoạch. Đợt B vẫn cần duyệt riêng.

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

## Những lựa chọn tại thời điểm đề xuất (đã chọn Đợt A ngày 2026-11-11)

- Đổi Hàng đợi QC thành Công việc của tôi, gom theo Job, mặc định Cần QC/Cần sửa theo assignment; lịch sử vẫn theo lượt gửi.
- Dùng trạng thái ô để xác định việc hiện tại, không chờ full feedback M12 và không tự đóng submission.
- Đợt A trước (còn mở tab) hay thêm Đợt B (đã đóng tab). Khuyến nghị Đợt A trước để nghiệm thu nền tảng và trải nghiệm, sau đó Đợt B nếu thói quen làm việc yêu cầu.
- Mặc định chỉ hiện thông báo hệ thống khi không xem đúng Job; gom 3 giây và giới hạn nhắc lại sau reconnect 5 phút. Đây là giá trị đề xuất, chưa phải quyết định đã chốt.

## Kiểm chứng lần lập kế hoạch

Chỉ thay tài liệu, chưa thay source, dependency, DB hay khởi chạy dịch vụ. Kiểm chứng whitespace và liên kết nội bộ được thực hiện khi bàn giao kế hoạch; các kiểm thử runtime ở trên là yêu cầu cho triển khai, chưa chạy cho M42.


## T1 — Bản mẫu để duyệt (2026-11-10)

Chạy `pnpm exec tsx scripts/work-queue-prototype.mts`, mở `http://127.0.0.1:3110/work-queue-prototype`. Harness tạo adapter tạm bằng exclusive write, không ghi đè route có sẵn; Ctrl+C gỡ adapter. Route không tồn tại trong build sản phẩm thông thường. Không chạy harness cùng một lượt E2E khác dùng `.next-e2e`.

Mẫu nằm tại [submissions/prototype](../../src/features/submissions/prototype/prototype-page.tsx), luôn ghi rõ fixture, không gọi API hoặc ghi dữ liệu. Inbox và chuông M41 vẫn dùng source hiện hữu. “Xem phạm vi mẫu” mở minh họa các ô; chưa phải điều hướng Matrix thật hoặc kiểm tra quyền server.

Contract đề xuất dùng để duyệt:

| Nội dung | Quy tắc và ví dụ trong mẫu |
| --- | --- |
| Đơn vị | Một Job/dòng; Job Lidar 01 có ba lượt gửi, mở lịch sử thấy đủ ba phạm vi |
| Mặc định | Cần tôi xử lý: hợp các Job cần QC hoặc sửa theo assignment; tài khoản chỉ một vai trò nhận tập tương ứng. Linh QC nhóm Lidar, Annotator nhóm Camera thấy hai Job phân biệt |
| Cần QC | Chỉ scope đã gửi và còn được phép ghi; chưa có kết quả/pending cộng fixed. Lidar 01 có bốn ô lần đầu và một fixed |
| Cần sửa | Lỗi open trong scope được phép sửa; Minh thấy một Job/một ô, Linh thấy Camera với hai ô |
| Cùng Job | Lidar 01 đồng thời có việc QC và sửa ở hai phía; không gộp thành một trạng thái |
| Ngoài hàng đợi | Ô đã QC không lỗi, verified, chưa gửi và không tồn tại không tạo việc; verified vẫn giữ mã lỗi |
| Hết việc | Lidar 03 rời hàng đợi, vẫn nằm trong Đã gửi của Minh với submission Chờ QC nguyên trạng |
| Thứ tự | Mẫu dùng thời điểm gửi tăng dần và ghi nhãn gửi; chưa đủ lịch sử để khẳng định thời điểm bắt đầu chờ |
| Badge | Đếm Job trong bộ lọc và điều kiện tìm/nhóm; độc lập số notification chưa đọc |
| Owner | Không thuộc cặp có hàng đợi rỗng, tiếp tục xem toàn bộ qua Groups/Overview |

Mọi số đếm trong mẫu là fixture hữu hạn, **không phải** thuật toán tổng hợp server. T2 phải thực hiện cursor, count độc lập trang, lọc Task/Job, kiểm tra membership/assignment và quyền sửa hiện hành qua contracts hẹp; tính khoảng đóng từ ranges hợp lệ và ô thưa, không dựng tích object × frame. T2 cũng cần định vị Matrix thật và trạng thái loading/error/tải thêm giữ dữ liệu cũ. Mẫu không chứng minh các yêu cầu backend này.

Kiểm chứng source cuối ngày 2026-11-10:

- `pnpm lint`, `pnpm typecheck`, `pnpm test` (14/14), `pnpm build`: đạt. Build không chứa `/work-queue-prototype`.
- `WORK_QUEUE_PROTOTYPE=1 pnpm test:e2e tests/e2e/work-queue-prototype.spec.ts`: 4/4 đạt trên desktop/narrow sau khi tách component. Kiểm tra giao diện sáng/tối, reduced motion, CSS zoom 200%, Escape trả focus và không tràn ngang; ảnh theme tối được xem trực tiếp. Đây chưa phải kiểm chứng screen reader/browser zoom/thiết bị thật.
- Lượt build đầu thất bại do dev type cache còn tham chiếu adapter thử đã gỡ. Đã bổ sung cleanup generated types của harness sau khi child kết thúc; chạy lại E2E và toàn bộ checks ở trên đạt.
- Không chạy DB integration/hai session thật hoặc thử notification hệ thống vì thay đổi hiện tại chỉ là mẫu fixture; chưa có query/DB/transport mới. Không coi tài khoản giả lập là bằng chứng phân quyền.

Trạng thái tại lần bàn giao mẫu 2026-11-10: T1 chờ duyệt, T2–T6 chưa thực hiện. Yêu cầu tiếp tục 2026-11-11 và kết quả triển khai được ghi ở các mục bên dưới; không có schema/migration, dependency hoặc Web Push mới.


## Phương án thực hiện đã chọn — 2026-11-11

Thứ tự là hàng đợi DB → chuông theo sự kiện → SSE M13 cho `submission.ready` → Notifications API desktop → kiểm chứng. Không thêm dependency, schema hay migration. Web Push và workflow feedback M12 vẫn nằm ngoài thay đổi này.

- Ranh giới: jobs xuất SQL contract assignment/presence/thứ tự Track; qc-matrix xuất contract tổng hợp ô thưa; submissions giữ query/cursor/DTO hàng đợi; app ghép hai contract đọc để tránh vòng phụ thuộc service giữa submissions và qc-matrix.
- Tổng hợp bằng PostgreSQL `int8range`/multirange, hợp phạm vi đã gửi được phép ghi, cắt theo presence, trừ ô reviewed và đếm open/fixed riêng. Không dùng `generate_series` hay dựng tích object × frame. Chỉ pending thuộc workflow ghi hiện có được tạo việc; không suy accepted hoặc bỏ mã lỗi.
- Badge do server tính trên toàn bộ scope theo cùng bộ lọc, độc lập cursor và notification unread. Seek cursor chứa thời gian UTC có microsecond cùng UUID; DTO/cursor/query đều được Zod kiểm tra. Nhãn thời gian là “Lượt gửi đầu tiên”, không khẳng định thời điểm bắt đầu chờ sửa khi thiếu lịch sử tương ứng.
- SSE đăng ký trước khi đọc baseline/replay; một LISTEN/process, tối đa 128 subscription và 8/tài khoản/process, buffer 16 KiB/kết nối, replay tối đa 50 event/trang, heartbeat và kiểm tra lại session/quyền 15 giây. Listener mất kết nối đóng stream để client reconnect/backoff; kết nối lại đọc từ DB theo cursor.
- Tab đầu đồng bộ chuông bằng HTTP và lấy baseline, không phát popup lịch sử. Các tab có stream riêng để cập nhật query; Web Locks chọn một tab trình bày mỗi đợt, BroadcastChannel chia sẻ trạng thái focus/Job, ID đã trình bày lưu local có giới hạn 512/5 phút. Các tab cùng giữ đợt pending nên tab khác tiếp quản khi tab trình bày đóng. Đây không phải bảo đảm exactly-once của hệ điều hành.
- Chỉ xin quyền khi bấm, tùy chọn theo user/trình duyệt. Browser cần HTTPS/localhost, Notifications, Web Locks và BroadcastChannel; không hỗ trợ thì chuông HTTP/SSE vẫn dùng được. Click kiểm tra lại session và recipient trước mở Job; đóng popup không mark-read.

Bằng chứng cuối và phần chưa nghiệm thu được cập nhật sau kiểm thử; chưa đánh dấu M13 hoặc T6 hoàn tất trong lúc đang chạy.


## Các lỗi và phần chưa nghiệm thu — ghi nhận theo yêu cầu 2026-11-11

### Lỗi còn tái hiện, chưa sửa trong M42

| Mã | Luồng / nơi kiểm tra | Cách tái hiện | Mong đợi | Thực tế và bằng chứng | Phạm vi / trạng thái |
| --- | --- | --- | --- | --- | --- |
| ERR-01 | Đổi mật khẩu; [auth-actions](../../tests/e2e/auth-actions.ts), [auth E2E](../../tests/e2e/auth.spec.ts) | Đăng ký → mở Đổi mật khẩu → nhập mật khẩu hiện tại sai → sửa xác nhận mật khẩu mới cho khớp → gửi | Hiển thị “Mật khẩu hiện tại không đúng.” | E2E desktop/narrow chờ 5 giây nhưng không thấy thông báo; lỗi tái hiện cả khi header chỉ render chuông, không gắn runtime SSE mới | Lỗi phản hồi/validation form tài khoản; chưa xác định nguyên nhân gốc, chưa sửa auth trong M42 |
| ERR-02 | Hủy nháp hồ sơ; [profile E2E](../../tests/e2e/profile.spec.ts), [profile hook](../../src/features/auth/hooks/use-update-profile.ts) | Đăng ký tên ban đầu → nhập tên trống và gửi để thấy validation → nhập “Bản nháp” → bấm Hủy thay đổi | Ô tên trở lại tên đã lưu ban đầu | Desktop/narrow vẫn giữ “Bản nháp”; lỗi tái hiện cả khi bỏ runtime SSE khỏi header | Form hồ sơ chưa hủy nháp đúng trong hành trình này; chưa sửa trong M42 |
| ERR-03 | Job ở viewport hẹp khi zoom; [Jobs E2E](../../tests/e2e/jobs.spec.ts) | Chạy hành trình Groups → Task → thêm Job ở project narrow, gồm bước zoom của bài kiểm tra | Nút Thêm Job cuộn tới được và nhận click | Timeout 60 giây; trace ghi `footer intercepts pointer events` khi bấm Thêm Job | Lỗi bố cục/focus viewport hẹp, có giới hạn tương tự đã ghi trong hồ sơ M22; chưa kết luận nguyên nhân gốc, chưa mở rộng sửa layout trong M42 |

Lệnh tái hiện chung: `AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e tests/e2e/auth.spec.ts tests/e2e/profile.spec.ts tests/e2e/jobs.spec.ts --workers=2`. Có thể thêm `--project=desktop` hoặc `--project=narrow` để tách môi trường. Dùng DB test riêng; không dùng dữ liệu production.

Lượt E2E toàn bộ: **30 đạt, 7 lỗi, 15 bỏ qua**. Bảy lỗi gồm hai trường hợp ERR-01, hai ERR-02, một ERR-03 và hai selector phân trang M42 đã sửa ở bảng dưới. Đối chiếu không gắn runtime SSE: auth/profile desktop vẫn lỗi tương ứng, một bài tổng quan đạt; source header được khôi phục ngay sau kiểm tra. Đối chiếu này chứng minh lỗi không cần runtime SSE để tái hiện, **không phải** bằng chứng chạy toàn bộ HEAD trước M42 hoặc đã tìm ra nguyên nhân gốc.

Logs/trace là artifacts local trong `scratch/` và `test-results/`, không đưa vào Git và không sao chép thông tin đăng nhập trong đó vào tài liệu. Khi chạy E2E tiếp theo, output mặc định có thể bị ghi lại; bảng này giữ các bước và kết quả cần tái hiện.

### Lỗi phát hiện trong M42 đã sửa

| Mã | Vấn đề | Cách sửa / kiểm chứng |
| --- | --- | --- |
| FIX-01 | Next Cache Components từ chối `export const runtime = "nodejs"` ở route stream | Dùng Node runtime mặc định, gỡ segment config không tương thích; production build và E2E stream đạt |
| FIX-02 | Liên kết mở Job được Base UI Button gán semantics button; bài kiểm tra không tìm được role link | Render Next Link trực tiếp với buttonVariants; E2E mở Matrix tại `work=qc` đạt desktop/narrow |
| FIX-03 | Selector lỗi phân trang bắt cả Next route announcer và thông báo ứng dụng | Scope selector vào main; E2E giữ 20 Job khi 503 rồi tải đủ 25 Job đạt desktop/narrow |
| FIX-04 | Cancel stream có thể đóng controller đã đóng; quota kiểm tra quá muộn trong ReadableStream start | Tách consumer-cancel cleanup và kiểm tra quota trước tạo stream; integration cancel/quota/slow-client đạt |
| FIX-05 | SQL assignment bị trùng tên bảng giữa scope trong/ngoài ở bản nháp truy vấn | Dùng alias Job và currentRoleCondition trực tiếp; integration count/outsider/thu hồi role đạt |
| FIX-06 | Click popup gộp chỉ mở hàng đợi action có thể không còn Job sau khi xử lý xong | Thêm `/inbox?jobId=…&history=1`, kiểm tra lại quyền server và dùng lịch sử lượt gửi độc lập số việc; E2E scoped history có ba lượt đạt |

### Chưa có bằng chứng nghiệm thu đầy đủ

- Popup hệ điều hành thật và hành vi Chrome/Edge/Safari trên thiết bị sử dụng; headless chỉ kiểm tra qua Notifications API giả lập với sự kiện thật.
- Restart toàn bộ process ứng dụng trong browser journey; đã thử terminate/reconnect PostgreSQL listener và browser offline/reconnect.
- Feedback hai chiều M12 chưa có sự kiện thật; Web Push sau đóng tab chưa triển khai, cần phạm vi Đợt B riêng.
- Không tuyên bố toàn bộ E2E hoặc toàn bộ M13/M42 hoàn tất khi các mục này còn mở.


## Kết quả triển khai và kiểm chứng cuối — 2026-11-11

- Đã triển khai Đợt A; `/inbox` là hàng đợi Job thật, có badge server/tìm/lọc/phân trang/lịch sử. `/notifications` có lịch sử sự kiện và cài đặt thông báo trình duyệt. Đã nối SSE cho `submission.ready`; không có Web Push, migration hoặc dependency mới.
- Static/unit: `pnpm lint`, `pnpm typecheck`, `pnpm test` (16/16) và `pnpm build` đạt. Build có các route work-queue/SSE/item và không chứa route fixture.
- DB test riêng: `pnpm test:integration` đạt 18/18. Lượt mở rộng `notification-stream.test.ts` đạt quota 8/user, singleton, listener restart, role/logout, replay và slow-client buffer không vượt 18.000 byte; bài thử chờ subscription thu hồi trước khi đọc để không vô tình giải phóng backpressure.
- E2E liên quan trực tiếp M42: **9 đạt, 1 bỏ qua có chủ đích** trên desktop/narrow. Bao gồm hàng đợi thật/scoped history, nối trang/503 giữ dữ liệu cũ, chuông/submission và browser API giả lập với sự kiện DB thật; nhiều tab, đóng tab, gom sự kiện, tắt tùy chọn, focus đúng Job và đổi tài khoản. Jobs desktop thêm một bài đạt; Jobs narrow vẫn ERR-03. Lượt kết hợp là **10 đạt, 1 lỗi, 1 bỏ qua**. Không coi kết quả này là toàn bộ E2E đạt.
- Tải source cuối: `AUTH_E2E=1 NOTIFICATION_LOAD=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e tests/e2e/notification-load.spec.ts --project=desktop --workers=1`: đạt. Máy Apple M3 Pro, 12 core, RAM 36 GiB, Darwin 25.6.0, Node 24.21.0; Next development server nguồn hiện tại, PostgreSQL test local; 10 tài khoản/20 tab, 27 submission thật, 54 cập nhật chuông, các HTTP mutation gửi tuần tự. **54/54 dưới 2 giây, p95 215 ms, tối đa 777 ms**, đo từ trước request đến chuông (cận trên gồm transaction/HTTP). Hai tab offline nhận đủ lần gửi bổ sung sau reconnect. File bằng chứng local được sao lưu tại `scratch/m42-load-final.json`, không commit artifact.
- Phần chưa nghiệm thu và lỗi tái hiện được giữ trong [bảng lỗi](#các-lỗi-và-phần-chưa-nghiệm-thu--ghi-nhận-theo-yêu-cầu-2026-11-11). Không tạo commit/push hoặc dùng DB phát triển cho integration.

## Kiểm tra trước commit — 2026-11-15

- `git diff --check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (16/16) và `pnpm build`: đạt. Build không chứa route prototype.
- `TEST_DATABASE_URL=…/framerelay_test pnpm test:integration`: 18/18 đạt trên PostgreSQL test riêng, gồm hàng đợi và vòng đời SSE/replay/listener/quota/client chậm.
- `AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e --workers=2`: 32 đạt, 5 lỗi, 15 bỏ qua. Các bài hàng đợi, phân trang, thông báo trình duyệt, chuông và submission đạt. Năm lỗi tái hiện ERR-01 (desktop/narrow), ERR-02 (desktop/narrow) và ERR-03 (narrow) trong bảng lỗi phía trên; không sửa auth/profile/layout trong lượt kiểm tra này.
- `WORK_QUEUE_PROTOTYPE=1 pnpm test:e2e tests/e2e/work-queue-prototype.spec.ts --workers=2 --output=scratch/review-m42-prototype`: 4/4 đạt desktop/narrow; harness gỡ route tạm sau khi kết thúc.
- Không chạy lại phép đo tải, prototype Matrix hoặc kiểm chứng popup hệ điều hành thật. Không coi lượt kiểm tra này là nghiệm thu toàn bộ M13/M42. Artifacts E2E giữ local và không commit.
