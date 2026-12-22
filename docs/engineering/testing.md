# Kiểm thử foundation

- `pnpm lint`, `pnpm typecheck`, `pnpm build`: static checks và production output.
- `pnpm test`: Vitest kiểm tra boundary môi trường (URL PostgreSQL và secret), không chạy integration ngầm.
- `pnpm test:e2e`: Playwright Chromium desktop và viewport hẹp, kiểm tra skip link, trang tổng quan cho khách, không tràn ngang, không pageerror/CDN request, footer giữ ở đáy viewport khi cuộn nội dung. Mặc định tự chạy dev server.
- Với production: `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3000 pnpm test:e2e` sau `docker compose up -d`.
- `docker compose -f compose.test.yaml up -d --wait`, rồi `TEST_DATABASE_URL=postgresql://framerelay_test:test_only_password@127.0.0.1:5433/framerelay_test pnpm test:integration`: migration lặp lại, uniqueness và roundtrip PostgreSQL thật. Từ chối URL trùng DB dev hoặc tên DB không có `test`.
- Không tạo test nghiệp vụ khi chưa có nghiệp vụ. Khi triển khai auth/realtime phải bổ sung hai tài khoản, tách nhóm, reconnect, retry và conflict revision theo kế hoạch.

## Vị trí tests

Unit tests theo feature đặt cạnh module dưới `src/features/`; tests shared có thể đặt cạnh module dưới `src/shared/`. Vitest nhận các file `*.test.ts` tại hai cây này cùng tests foundation trong `tests/`. Các file test TSX chỉ thêm khi cần và có môi trường React phù hợp. Integration tests liên quan DB giữ trong [tests/integration](../../tests/integration/database.test.ts); browser tests trong [tests/e2e](../../tests/e2e/foundation.spec.ts).

## Kiểm chứng kỹ thuật Matrix

- `MATRIX_PROTOTYPE=1 MATRIX_PRODUCTION=1 pnpm test:e2e`: harness tạo adapter thử tạm, build source hiện tại, chạy standalone production server với assets local trên cổng riêng 3108 và gỡ adapter khi kết thúc. Không chạy cùng một Next dev/build khác trong repository. Không tái sử dụng image Docker hoặc server cũ. Bộ E2E gồm cả foundation, keyboard/editor, viewport hẹp/zoom và đo 12 mẫu desktop; bài đo narrow chủ động bỏ qua vì phép đo có viewport cố định.
- `MATRIX_PROTOTYPE=1 pnpm test:e2e`: cùng harness trên dev để điều tra tương tác; không dùng kết quả dev để nghiệm thu hiệu năng production. Browser measurements lưu trong attachment `matrix-measurements`, ảnh editor/zoom trong `test-results/` (không đưa runtime artifacts vào Git).
- `pnpm test:e2e` thông thường chỉ dùng route sản phẩm; bộ prototype được skip có lý do khi không bật biến. Sau đo production phải chạy lại `pnpm build` để output cuối không chứa route thử. `pnpm typecheck` sinh lại route types sau khi adapter đã gỡ.
- Muốn xem thủ công: `pnpm exec tsx scripts/matrix-prototype.mts`, mở `http://127.0.0.1:3108/matrix-prototype`, Ctrl+C để gỡ route và type output của lần dev thử (Next.js sinh lại ở lần chạy sau). Nếu tiến trình bị SIGKILL/mất điện, kiểm tra file adapter do harness tạo trước khi gỡ; harness cố ý không tự ghi đè file có sẵn.
- Bộ unit hiện tại không còn các bài Matrix contract/columns/schema/review-transition cũ. Kiểm chứng API Matrix bằng [integration](../../tests/integration/matrix.test.ts) trên DB test riêng và UI bằng prototype E2E khi bật cờ; không coi lượt unit mặc định là bằng chứng bao phủ các contract này.

## Auth thật và DB test

- `AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e`: migrate DB test, tạo server source mới cổng 3109 với secret ngẫu nhiên mỗi lần chạy, không dùng `.env` để kết nối DB dev. Các contexts độc lập kiểm tra đăng ký, login sai/đúng, refresh/logout, tạo nhóm, thêm thành viên, đổi role và thu hồi membership trên desktop/narrow. Tài khoản kiểm thử được dọn theo ID/email của test.
- `pnpm test:e2e` mặc định chỉ chạy foundation; auth E2E được skip khi chưa bật cờ và chưa cung cấp DB test. Không coi lượt mặc định là kiểm chứng auth.
- Integration vẫn dùng `TEST_DATABASE_URL=…/framerelay_test pnpm test:integration`; bao gồm auth API thật, expiry, revoke và origin checks.
- Cổng mặc định E2E đổi thành 3109 và `reuseExistingServer: false`; production URL chỉ được cung cấp khi người chạy xác minh đó là build nguồn hiện tại. Không chạy build đồng thời với server test trong cùng repository.

## Job workspace

Cùng lệnh auth E2E với DB test, `jobs.spec.ts` kiểm tra Group → Task → Job/cặp trên URL trong Group, chuyển tiếp URL cũ, breadcrumb và ma trận ID/Class/frame sau refresh → QC xem; bảng dùng Track/ranges thật, giữ khoảng trống và phân biệt chưa QC; Annotator chỉ chọn ID/Done, không có editor lỗi; thử ghi Track trực tiếp bằng QC và kiểm tra assignment khóa role. Unit range không dùng DB; integration kiểm tra composite FK, transaction rollback, quyền từng Job, bounds, uniqueness và cursor Track.

## Submission, Inbox và durable notification

Auth E2E chuẩn bị submission qua API (form gửi QC đã gỡ khỏi Job), kiểm tra nhiều Track/ranges, lỗi pending overlap, gửi phần mới, QC mở Inbox/deep link đúng phạm vi và mark-read giữ sau refresh. Chưa kiểm tra feedback/Matrix nghiệp vụ/SSE vì chưa có các tính năng đó.

DB integration kiểm tra rollback khi notification insert lỗi, retry/double-click cùng key, hai request khác key trùng phạm vi, cursor timestamp microseconds, recipient/role checks và replay contract. Các thay đổi/constraint giả lập lỗi chỉ áp dụng DB test và được gỡ trong finally. Không chạy auth E2E và integration đồng thời trên cùng DB test vì bài LISTEN nhận tín hiệu toàn channel.

Lượt nghiệm thu M11: 13 unit tests, 9 integration tests và 10 E2E tests đạt; 6 prototype tests skip có chủ đích. Log `Request failed { errorType: 'Error' }` trong integration HTTP là lỗi giả lập để kiểm tra sanitized 500, không phải check thất bại.

## Lệnh dev và harness

`pnpm dev` chuẩn bị DB dev Docker rồi chạy Next.js trên host. Playwright và prototype gọi `pnpm dev:next` để chỉ khởi động Next.js với DB/URL/cổng kiểm thử được chỉ định; không dùng `pnpm dev` trong harness. Hướng dẫn chạy hằng ngày và migration riêng tại [README](../../README.md#phát-triển-bằng-node).

## Task và form nhóm

`tasks-migration.test.ts` tạo schema giao dịch riêng trên DB test, dựng Job trước migration 0009, kiểm tra backfill theo Group và giữ ID rồi rollback toàn bộ schema kiểm thử. `jobs.test.ts` kiểm tra nhiều Job trong Task, quyền Task, composite FK và rollback flag assignment khi Task sai nhóm. `add-members.test.ts` kiểm tra batch nguyên tử, tài khoản thiếu/trùng, owner và vai trò loại trừ.

Playwright truyền `FRAMERELAY_E2E=1` để Next dùng `.next-e2e` riêng, tránh khóa/cập nhật output của server dev người dùng ở `.next`. Biến này chỉ chọn thư mục output, không bỏ qua session/quyền. Server kiểm thử vẫn là process mới cổng 3109, DB test riêng và không reuse server đang có; artifacts không đưa vào Git.

Giới hạn lượt M22: integration 12/12 đạt; E2E cơ bản Task/Job đạt desktop/mobile, lượt mở rộng phát hiện selector test thành viên và tràn dialog khi CSS zoom 200%. Bản sửa cuối chưa chạy lại vì người dùng duyệt giao diện và yêu cầu dừng kiểm thử mở rộng; không coi toàn bộ E2E đạt.

## Dialog thành viên nhóm

E2E `groups.spec.ts` kiểm tra mở/đóng giữ URL, focus/Escape và rời nhóm có xác nhận. `jobs.spec.ts` kiểm tra Job trên thẻ thành viên, metadata Task/role/frame và khóa thao tác sau assignment; đo header/form sau animation để kiểm chứng chỉ danh sách cuộn trên desktop/narrow. Integration `jobs.test.ts` tạo assignment thật rồi thử owner loại và thành viên tự rời, đều trả 409. Bằng chứng và giới hạn lượt M23 tại [kế hoạch](../plans/m23-group-members-dialog.md).


## Hồi quy hydration trang nhóm

Hành trình `jobs.spec.ts` thu thập `pageerror` ở cả Annotator và QC, yêu cầu danh sách lỗi rỗng sau tạo nhóm, mở Job, reload, chuyển tiếp URL cũ và quay về nhóm qua breadcrumb Task. Bài kiểm tra này bắt được lỗi server render loading nhưng query cache client render ngay PageLayout; không chỉ kiểm tra giao diện vẫn thao tác được sau khi React phục hồi.


## Action theo phân công Job

`job-role-actions.test.ts` chạy trên DB test: owner/Annotator/QC/người ngoài; chặn QC trước khi Done được gửi; ngưỡng 2 ID tạo một submission/notification, retry/cạnh tranh không trùng; gửi sớm phần còn lại; mã/frame/cursor sai; revision stale; fix/verify giữ mã lỗi; không suy ô trống là reviewed; trigger lỗi log làm rollback Done. Trigger chỉ tạo trong DB test và gỡ ở finally.

E2E `job-role-actions.spec.ts` dùng ba session owner chỉ xem, Annotator và QC, kiểm tra cấu hình, checkbox, tự gửi/gửi sớm, editor nhiều mã, Escape, refresh, báo sửa và xác nhận, dialog lịch sử; desktop/narrow. Checkbox kiểm tra bằng click rồi chờ kết quả lưu vì request bất đồng bộ. `jobs.spec.ts` giữ hành trình điều hướng/layout, xác nhận Annotator không mở editor lỗi.

## Feedback lỗi Job Matrix

Unit `job-action-feedback.test.ts` kiểm tra ID/frame 0, link theo context đã validate, context malformed và lỗi mạng/server không khẳng định rollback khi chưa rõ kết quả. Integration submissions kiểm tra code/details xung đột là khoảng giao nhau đúng Track/Job. E2E `job-error-feedback.spec.ts` tạo pending thật trên DB test, thử Done trùng, kiểm tra Alert nhìn thấy/không có success cũ, link lượt gửi/nút đóng trong viewport và checkbox trở lại chưa Done; sau đó hoàn thành ID khác thành công trên desktop/narrow.

## Ma trận object và hoàn thành cuối hàng

`job-role-actions.test.ts` bổ sung Job 120 object: đọc đồng thời không trùng UUID, thứ tự số 1–50/51–100/101–120, ranges ban đầu toàn Job, quyền người ngoài và gửi QC sau Done ở trang cuối. E2E role actions dùng Job có objectCount, kiểm tra bỏ Class, cột Hoàn thành ghim phải, đổi trang và checkbox theo từng hàng; hành trình legacy giữ ranges thật và feedback overlap không đổi.


## Cuộn tải thêm Matrix

Unit merge trong `job-matrix-rows.test.ts` kiểm tra giữ hàng/ô các trang trước, UUID và Track/frame không trùng, frame 0 và trạng thái mới nhất. E2E `job-role-actions.spec.ts` cuộn 50→100→120 ID, giả lập 503 khi tải thêm rồi thử lại, giữ scroll và dữ liệu cũ; đếm UUID hàng DOM < 50, columnheader < 100 với 120 ID × 200 frame, quay về ID đầu và tiếp tục toàn bộ workflow QC. Đây là kiểm tra virtual hóa DOM, không khẳng định bộ nhớ query không tăng theo dữ liệu đã tải.


## Cập nhật checkbox Matrix

Unit `job-matrix-row-sharing.test.ts` kiểm tra identity hàng/ô khi hoàn thành ID, refetch dữ liệu tương đương, sửa một frame, nối ID và đổi vùng/quyền QC. E2E role actions dùng MutationObserver trên vùng frame trong lúc tick ID đầu: giữ nguyên DOM cells và không có childList/characterData mutation; vẫn kiểm tra checkbox theo kết quả server và tiếp tục workflow theo ngưỡng. Kiểm tra này không đo số lần hàm React được gọi hay FPS production.

## Theme giao diện

[Theme E2E](../../tests/e2e/theme.spec.ts) kiểm tra mặc định theo thiết bị, cập nhật khi thiết bị đổi, chọn sáng/tối thủ công, lưu sau refresh/điều hướng, popover và không lỗi hydration trên desktop/narrow. Với `MATRIX_PROTOTYPE=1`, kiểm tra đổi màu AG Grid và editor đang mở mà vẫn giữ focus/dữ liệu. Không cần DB cho các bài này.


## Tiến độ Annotation theo frame

Unit [annotation-progress](../../src/features/jobs/annotation-progress.test.ts) kiểm tra trừ khoảng đóng, frame 0, biên frame lớn và validate JSON tiến độ. [Integration](../../tests/integration/annotation-progress.test.ts) kiểm tra quyền QC/Annotator, revision stale, khoảng ngoài presence, hoàn thành/hoàn tác một phần, gửi sớm/retry, giữ kết quả ở hai lượt của cùng ID, sửa lỗi ở lượt cũ và thêm ID cập nhật objectCount. Test dùng DB riêng theo lệnh integration hiện có.

E2E [annotation-progress](../../tests/e2e/annotation-progress.spec.ts) chạy với AUTH_E2E và DB test: thêm ID trong dialog, chọn một ô/đổi khoảng, đưa một frame về chưa làm, refresh, gửi từng phần, QC chỉ sửa frame đã gửi và hoàn thành phần còn lại bằng checkbox. Cùng [role actions](../../tests/e2e/job-role-actions.spec.ts) và [feedback](../../tests/e2e/job-error-feedback.spec.ts) kiểm tra desktop/narrow. Frame DOM được giữ; khi tiến độ đổi chỉ hàng tương ứng cập nhật ký hiệu, thay kỳ vọng cũ không thay bất kỳ ô frame nào sau Done.


## Lịch sử Job cuộn tải thêm

Role actions integration kiểm tra query `action` qua nhiều cursor, không trùng/thiếu, kết quả rỗng, action sai và quyền người ngoài. [Activity E2E assertions](../../tests/e2e/activity-assertions.ts) chạy trong role actions desktop/narrow: lọc Gửi QC qua API thật, fixture phân trang 20→25 và lỗi 503/retry giữ item cũ, kiểm tra header cố định và filter/nút đóng hiển thị khi danh sách cuộn.

Bộ lọc người thực hiện: integration kiểm tra actorId/action kết hợp, actors độc lập cursor/filter và không có actor ngoài lịch sử Job; E2E đổi QC + Gửi QC ra rỗng, chọn tất cả thao tác chỉ còn log QC rồi trả về tất cả người. Số đếm có nhãn riêng “Tổng số thao tác” để phân biệt với loading status.


## Tổng quan database

[Integration overview](../../tests/integration/overview.test.ts) kiểm tra tổng người loại trùng, quyền owner/assignment, ba trạng thái submission, khách và thu hồi membership trên DB test riêng. [E2E overview](../../tests/e2e/overview.spec.ts) cần `AUTH_E2E=1`: chuẩn bị nhóm/Job/submission qua API thật, kiểm tra số liệu, bộ lọc, refresh, zoom và lỗi/thử lại trên desktop/narrow. Foundation không dùng fixture dashboard; khách thấy liên kết đăng nhập và không nhận số liệu.


## Đổi trạng thái ô trực tiếp

[Annotation E2E](../../tests/e2e/annotation-progress.spec.ts) kiểm tra desktop/narrow: không có dialog trạng thái, giữ checkbox hoàn thành hàng, bấm 0/2/4 trong lúc request đầu bị giữ vẫn lưu đủ, giữ frame 1/3 chưa làm; bấm lại/Enter hoàn tác, refresh, gửi đúng 0/4 và frame đã gửi không đổi. Sau kiểm tra chọn lẻ, tích chọn tất cả vẫn hoàn thành các frame còn lại và bỏ một ô chưa gửi làm checkbox trở lại unchecked. QC chỉ sửa frame đã gửi. Role actions/feedback/Jobs được cập nhật từ checkbox sang click ô, giữ kiểm tra quyền, rollback/lịch sử và DOM các hàng khác.


## Trang auth độc lập

Foundation E2E kiểm tra trang login dùng SplitLayout/AuthLayout ngoài AppShell, main phủ viewport, desktop hai phần bằng nhau, mobile xếp dọc; chuyển đăng ký, validation Field/Controller, reset lỗi, zoom và quay lại workspace. Theme E2E kiểm tra persistence khi đổi giữa workspace và auth. Có thể đặt `--output=scratch/m40-layout-e2e` để tách artefact khỏi các lượt kiểm thử khác. Luồng xác thực DB thật vẫn cần `AUTH_E2E=1` và TEST_DATABASE_URL riêng.


## Thông báo trên header

`AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e tests/e2e/notifications.spec.ts tests/e2e/submissions.spec.ts --workers=2` kiểm tra desktop/narrow trên source mới. Notification E2E dùng session thật và HTTP fixture 45 item để kiểm chứng nối trang, 503/retry, icon check, tổng chưa đọc, reload, Escape/focus và responsive; submission E2E dùng DB thật để kiểm tra mark-read/deep link, đồng thời bắt pageerror. Integration `inbox.test.ts` kiểm tra unreadCount độc lập cursor, retry idempotent và thu hồi quyền. Kết quả/giới hạn tại [M41](../plans/m41-header-notifications.md).

`notification-context.test.ts` kiểm tra metadata của hai Job/Task, tên Annotator/QC, giữ metadata sau mark-read và không trả context cho người ngoài/role đã thu hồi. Notification E2E kiểm tra nội dung Cần QC/Cần sửa và tên dài trên cả trang đầy đủ/popover; Cần sửa dùng HTTP fixture vì workflow thật chưa phát sinh `feedback.ready`.


## M42 — Mẫu hàng đợi theo Job

`WORK_QUEUE_PROTOTYPE=1 pnpm test:e2e tests/e2e/work-queue-prototype.spec.ts` khởi động source mới cổng 3110 qua [harness](../../scripts/work-queue-prototype.mts), tạo route fixture tạm và gỡ khi dừng. Không bật đồng thời MATRIX_PROTOTYPE/AUTH_E2E hoặc chạy song song server khác dùng `.next-e2e`. E2E kiểm tra gom lượt gửi, assignment giả lập nhiều nhóm, bộ lọc/tìm kiếm, scope pending/open/fixed/verified, Escape/focus, dark/reduced-motion và zoom desktop/narrow. Các bài này không chứng minh quyền server, DB aggregation, realtime hoặc thông báo hệ thống; chỉ phục vụ duyệt mẫu T1. Lượt E2E mặc định skip mẫu khi không bật cờ.


## M42 — Hàng đợi dữ liệu thật, SSE và desktop

- `TEST_DATABASE_URL=…/framerelay_test pnpm test:integration`: 18 bài đạt. `work-queue.test.ts` kiểm tra ba lượt/Job, open/fixed/verified, không tự accepted, quyền/thu hồi role, count độc lập cursor, filter và hơn 2 tỷ frame không liệt kê từng ô. `notification-stream.test.ts` bổ sung restart listener, baseline/replay/logout, singleton, quota 8/user và bounded slow client; lượt mở rộng riêng đã đạt.
- `AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e tests/e2e/work-queue.spec.ts tests/e2e/work-queue-pagination.spec.ts tests/e2e/browser-notifications.spec.ts tests/e2e/notifications.spec.ts tests/e2e/submissions.spec.ts --workers=2`: source mới, DB thật cho workflow; fixture chỉ dùng để kiểm tra nối trang/lỗi/tên dài. Browser Notifications API được giả lập để quan sát gom/dedup/tab đóng/focus/đổi tài khoản mà không xin quyền hệ điều hành trong headless. Không coi mock là bằng chứng popup thật.
- `AUTH_E2E=1 NOTIFICATION_LOAD=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e tests/e2e/notification-load.spec.ts --project=desktop --workers=1`: 10 tài khoản/20 tab, 27 event/54 lần cập nhật chuông, không chạy cùng integration hoặc E2E khác. File `notification-load.json` lưu máy/OS/tải/p95 trong output test; runtime artifacts không đưa vào Git. Đồng hồ từ trước HTTP request tới chuông là cận trên bảo thủ của commit → UI.
- Lượt E2E toàn bộ phát hiện lỗi đổi mật khẩu/hủy nháp profile ở desktop/narrow, vẫn tái hiện trong lượt đối chiếu header không gắn runtime SSE; auth/profile không bị sửa trong M42. Một lượt Jobs narrow bị footer che nút khi zoom, phù hợp giới hạn layout đã ghi trước đây. Không tuyên bố toàn bộ E2E đạt. Các kiểm tra liên quan trực tiếp và giới hạn được ghi ở kế hoạch M42.


## Layout workspace và điều hướng khỏi Job

`AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e tests/e2e/workspace-layout.spec.ts tests/e2e/foundation.spec.ts tests/e2e/theme.spec.ts --workers=2` kiểm tra source hiện tại. Bài workspace-layout tạo tài khoản/nhóm/Job trên DB test, mở Matrix, chuyển qua breadcrumb rồi Back/Forward và sidebar. Khi Activity còn giữ `.job-workspace` ẩn trong DOM, route thường vẫn có max-width 1380px, overflow auto và cuộn được; header/footer đứng yên. Desktop/narrow cùng chạy; hai bài theme dành cho prototype chỉ chạy khi bật harness Matrix riêng.


`AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e tests/e2e/header-account.spec.ts` kiểm tra tài khoản tên dài ở header, không còn trong sidebar, footer 12px/ghi nhận người tạo, Escape trả focus, điều hướng hồ sơ và đăng xuất trên desktop/narrow. Bài này giảm CSS viewport còn một nửa để kiểm tra bố cục tương đương browser zoom 200%, không dùng `body.zoom` cho tọa độ menu portal; đây không thay cho thao tác zoom thật của trình duyệt.


`AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e tests/e2e/matrix-layout.spec.ts` kiểm tra Job 20 frame/50 ID trên DB test. Desktop 2400×1400 đo grid cao trên 900px, đáy grid sát padding panel và frame cuối sát cột Hoàn thành; sau đóng sidebar/resize vẫn giãn đúng. Desktop hẹp/mobile giữ cuộn ngang riêng, không tràn trang; footer còn trong viewport. Bài này phát hiện hồi quy chiều cao cố định 560px mà kiểm tra visible đơn thuần bỏ sót.

## Ghi chú ID, cấu hình batch và tiến độ toàn Job

`matrix-notes-progress.test.ts` kiểm tra DB thật: quyền sửa ghi chú riêng Annotator/QC, người ngoài, giới hạn nội dung, retry/concurrency, xóa nội dung vẫn giữ revision và rollback khi activity lỗi; tiến độ qua 120 ID, lazy IDs, ready/sent phối hợp, hoàn tác và phạm vi hơn 2 tỷ frame không cấp phát từng ô. `matrix-notes-progress.spec.ts` kiểm tra desktop/narrow với hai session thật: batch có nhãn, ghi chú nhiều dòng giữ sau refresh, đọc phần của đối tác, xung đột giữ nháp/tải bản mới và progress không giảm sau gửi QC. Chạy bằng AUTH_E2E và TEST_DATABASE_URL riêng; không chạy đồng thời integration do bài rollback dùng trigger trên DB test.


Ghi chú tại ô: `matrix-notes-progress.spec.ts` xác minh nội dung hai dòng hiển thị trước khi sửa và hàng cao hơn 34px, đọc ghi chú vai trò khác không có nút sửa/dialog, Escape hủy, Ctrl+Enter lưu và conflict giữ nháp/tải bản mới. `matrix-layout.spec.ts` cuộn nháp khỏi vùng render, xác nhận textbox bị unmount rồi quay lại giữ đúng nội dung. Ảnh `notes-inline-light/dark.png` lưu trong kết quả E2E desktop/narrow; trước chụp cuộn ô vào viewport và xác nhận nhìn thấy toàn bộ nút chứa ghi chú.


M44/T9: fixture `matrix-note-fixture.ts` dùng DB test tạo ghi chú hai vai trò và 4 ID đã gửi QC trên Job 50 ID/20 frame. Layout E2E chụp toàn bảng 1920px sáng/tối và editor gọn, xác minh ghim ghi chú khi rộng và tiếp tục cuộn frame sau resize xuống 1100px. Note E2E kiểm tra Shift+Enter xuống dòng; layout dùng Enter lưu, giữ Ctrl+Enter trong hành trình QC và Escape hủy.


M44/T10: unit `track-note-autosave.test.ts` kiểm tra debounce 700ms, gõ khi request chưa xong, các ô độc lập, revision từ ACK, retry kết quả chưa rõ, conflict và nháp không bị polling thay. Integration notes kiểm tra revision response cả ghi mới/retry. E2E notes dùng textarea thường trực/readonly theo vai trò, Enter xuống dòng, tự lưu/refresh, không trạng thái lưu, giữ nhập mới khi request đang chờ và conflict. Layout E2E kéo cao hàng tại cột ID, kéo rộng frame/ghi chú/Hoàn thành, kiểm tra giữ chiều cao sau đổi cột và ArrowDown; nháp qua cuộn.


Bỏ tích trước khi gửi: `matrix-completion-undo.spec.ts` kiểm tra chọn/bỏ chọn toàn ID dưới ngưỡng batch, refresh giữ kết quả, ID có sentRanges và readyRanges chỉ hoàn tác phần chờ, đã gửi toàn ID khóa checkbox. Chạy desktop/narrow trên DB test; integration annotation-progress kiểm tra draft không sửa frame đã gửi và giữ QC qua nhiều lượt.

### Đồng bộ dữ liệu Job M45

- [Unit bộ gom](../../tests/job-sync-controller.test.ts) dùng đồng hồ giả và QueryClient thật để kiểm tra luồng tín hiệu liên tục, đúng Job, tab ẩn, mất SSE, dispose và tín hiệu đến giữa lúc refetch hoặc nối trang.
- [Integration tín hiệu Job](../../tests/integration/job-change-publication.test.ts) dùng PostgreSQL test riêng để đối chiếu UUID qua LISTEN với các thao tác ghi, rollback, retry và GET Matrix. [Integration SSE](../../tests/integration/notification-stream.test.ts) kiểm tra lọc người nhận, role bị thu hồi, một listener, `job-sync` khi kết nối lại, giới hạn bộ đệm và replay thông báo.
- [E2E dữ liệu Job](../../tests/e2e/job-data-sync.spec.ts) dùng hai tài khoản đăng nhập DB test qua server chạy từ source. Kịch bản editor đòi 409 sau khi Annotator báo sửa và Matrix của QC đã cập nhật. Kịch bản nối trang trì hoãn request trang sau để kiểm tra lượt làm mới vẫn chạy và giữ các trang đã tải.
- `AUTH_E2E=1 JOB_SYNC_LOAD=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e tests/e2e/job-data-sync-load.spec.ts --project=desktop --workers=1` đo 10 tài khoản, 20 tab và 5 Job. Bắt đầu sau khi các tab đã nhận `job-sync`. Đo từ trước HTTP PATCH tới khi ô đổi chữ trên mỗi tab, đếm GET theo API và kiểm tra không đọc nhầm Job. Không chạy đồng thời với integration hoặc E2E khác. Số đo lưu ở [kế hoạch M45](../plans/m45-job-data-sync.md).

### Ngưỡng ID và Gửi luôn (bổ sung M45)

- `batch-threshold.test.ts` kiểm tra ID làm dở không tự gửi, N-1/N ID, hạ ngưỡng, bỏ tích, gửi luôn và retry đồng thời. `batch-send-now.test.ts` kiểm tra 120 ID chờ được gửi hết, chia lượt và rollback khi lượt sau lỗi.
- `job-change-publication.test.ts` và `notification-stream.test.ts` kiểm tra phạm vi nhận và việc gom không làm hẹp phạm vi.
- `job-batch-sync.spec.ts` đếm GET phía QC khi hoàn thành 10 ID với ngưỡng 5. Khi kiểm tra trên máy cá nhân, chỉ chạy spec liên quan với `--project=desktop --workers=1`; không chạy bộ E2E rộng hoặc bài đo tải nếu không cần.

Từ 2026-12-22 bảng chỉ hiện ghi chú QC: `matrix-notes-progress`, `matrix-layout` và `job-data-sync` dùng phiên QC để nhập ghi chú, Annotator đọc readonly và cột `note-annotator` không xuất hiện.
