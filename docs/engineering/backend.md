# Backend và tài khoản local

Đối chiếu hành vi hiện có tại [kiến trúc](../ARCHITECTURE.md). Hạ tầng dùng Drizzle/pg qua [shared DB](../../src/shared/server/db/index.ts), có `server-only`, khởi tạo lazy và pool tối đa 10 connections/process. [Instrumentation](../../src/instrumentation.ts) validate cấu hình bắt buộc trước khi server Node nhận request; không cần mở kết nối DB để build.

## Auth

Better Auth email/password dùng schema feature và Drizzle adapter có transaction. Route auth chỉ là adapter; session được xác minh bằng API thư viện và DB, cookie cache tắt. Mật khẩu 12–128 ký tự. Không có OAuth, xác minh email hoặc reset qua email trong MVP local.

Người dùng đăng ký tại `/login`. `/account` và routes groups kiểm tra session sau Suspense, chuyển tới `/login` nếu vô danh. Logout gọi Better Auth rồi xóa Query cache phía client. Không truyền session token hoặc password hash vào UI. Menu tài khoản trong sidebar dẫn tới `/account/password`; route kiểm tra session, form gọi API `changePassword` của Better Auth với mật khẩu hiện tại và `revokeOtherSessions: true`. Thư viện xác minh mật khẩu hiện tại, áp độ dài 12–128 ký tự, cập nhật hash và thu hồi các phiên khác trong transaction adapter; không có endpoint đổi mật khẩu tự viết.

Có thể tạo ít nhất hai tài khoản qua `pnpm db:seed-accounts` sau migration. Cấp `SEED_ACCOUNTS_JSON` qua môi trường với mảng object `{name,email,password}` từ nguồn local an toàn; không ghi credentials vào Git hoặc shell history. Script hash bằng API Better Auth, giữ nguyên tài khoản đã có email, không reset mật khẩu và chỉ in trạng thái chung. Seed không tự cấp membership.

## Nhóm và quyền

Service groups xác minh session, kiểm tra membership với query DB và không tin role/user ID từ client. Tạo nhóm và membership owner là một transaction. Thêm tài khoản theo email, đổi role hoặc loại thành viên chỉ dành cho owner; thành viên có thể tự rời trước khi có assignment. Owner không rời nhóm. Mỗi thành viên chỉ có vai trò Annotator hoặc QC; owner có thể không có vai trò nghiệp vụ.

Mutations membership khóa hàng group rồi đọc lại quyền. `hasAssignments` chặn đổi role/rời nhóm; Service tạo Job cập nhật flag trong cùng transaction/khóa group; insert Job lỗi rollback flag. Không thêm global admin hoặc cho phép tự join bằng ID nhóm.

JSON mutations nghiệp vụ kiểm tra origin trùng `BETTER_AUTH_URL`, content type và giới hạn 32 KiB. HTTP errors được làm sạch, có no-store; không trả SQL, stack hoặc credentials. Authorization không phụ thuộc ẩn controls.

## Schema và kiểm thử

Auth/groups sở hữu schema/service riêng; shared chỉ chứa hạ tầng. Schema CLI thuần, explicit paths trong Drizzle config, migrations SQL đã áp dụng giữ bất biến. Identity schema public là reference FK hẹp, không có repository auth công khai.

Integration auth dùng `tsx --conditions=react-server`, DB test riêng và migrate lặp lại. Các file DB tests chạy tuần tự tránh tranh migrate. Cách chạy unit/integration/E2E tại [testing](testing.md); không đưa network hoặc credentials thật vào unit tests.

Submission gửi QC đã ghi domain data + activity + notification trong cùng transaction. HTTP Inbox/notification/deep link đã hoạt động. Ô Job có revision, báo sửa/xác nhận trực tiếp trên lượt pending; full feedback/resubmission chưa triển khai; SSE đã nối sự kiện gửi QC hiện hữu; transport không sở hữu quy tắc nghiệp vụ.

## Task, Job và Track

Owner tạo Task trong Group rồi tạo Job với `taskId` bắt buộc thuộc cùng Group, bounds frame đóng và cặp hai người khác nhau có role phù hợp. Owner xem toàn bộ Job trong nhóm; cặp chỉ xem Job được gán. Chỉ Annotator được gán khai báo Track. Track ID duy nhất theo Job, ranges chuẩn hóa bằng gộp trùng/liền nhau và kiểm tra nằm trong Job; đọc Track phân trang tối đa 50/lượt. UI Annotator đổi trạng thái từng frame bằng API completion có ranges một frame và revision/Job lock; không tự đổi các frame chưa chọn. Không có API chỉnh phạm vi xuất hiện. Không có xóa Track hoặc thay assignment/bounds Job trong MVP hiện tại. Catalog lỗi lấy từ DB groups.

Scope contract jobs kiểm tra membership/assignment và phạm vi Track trong transaction của workflow gọi; không xuất repository riêng tư. Khi thêm submission, caller lấy actor từ session đã xác minh, không dùng user ID do client cung cấp.

## Submission và thông báo HTTP

Gửi QC khóa Job, kiểm tra quyền/Track/ranges trong transaction và từ chối overlap pending; không tự cắt phần bị trùng. Idempotency key theo Job/Annotator, payload chuẩn hóa cùng key trả lại bản cũ; payload khác trả 409. Domain write, activity và notification cùng commit/rollback.

Inbox/sent/Job history phân trang, chỉ xuất DTO cần thiết. Seek cursor dùng timestamp/UUID ở DB gốc để giữ microsecond precision. Notification list/mark-read/replay kiểm tra recipient và role/assignment hiện tại, không cấp quyền cho owner đọc thông báo riêng của người khác. SQL permission predicates chỉ nhận actor từ session đã xác minh.

GET adapters đọc request headers trước error boundary để framework tự xử lý request-time/prerender; boundary nghiệp vụ chỉ làm sạch lỗi ứng dụng. Không import Next navigation vào domain helpers hoặc Node DB tests.

Task list chỉ trả Task có Job được gán cho actor, trừ owner xem toàn bộ. Composite FK group/task của Job bảo vệ cả ghi trực tiếp DB. Batch thêm thành viên tại `/api/groups/[groupId]/members/batch` nhận `annotatorEmails`/`qcEmails`, khóa Group, xác minh owner và ghi nguyên tử; trùng membership hoặc thiếu tài khoản làm cả request thất bại.


## Hoàn thành ID và QC trên Job

Owner đặt ngưỡng 1–50 ID/Job (mặc định 1). Annotator được gán hoàn thành từng frame/khoảng frame hoặc toàn ID; readyRanges giữ phần chờ, sentRanges giữ phần đã gửi. Ngưỡng chỉ đếm và tự gửi ID đã phủ hết frame tồn tại; Gửi luôn gửi mọi readyRanges, kể cả ID làm dở, chia lượt 50 ID/200 ranges trong một transaction; khóa Job ngăn gửi trùng giữa các tab. Done lặp không tạo thêm log, gửi sớm dùng idempotency key. Không đánh dấu dữ liệu cũ hoàn thành tự động.

Writer QC kiểm tra lại assignment, ID có phần đã gửi, lượt pending chứa chính frame, ranges và catalog DB. Một ID gửi được nhiều phần rời nhau; reader giữ kết quả ở các lượt trước. Tiến độ đã gửi không đổi lại về chưa làm qua API completion. QC ghi review/mã lỗi; Annotator chỉ báo fixed cho ô có lỗi; QC xác nhận verified. Mã lỗi được giữ khi fix/verify, revision cũ khác trạng thái trả 409. Domain writes và log commit/rollback cùng nhau; gửi QC ghi thêm notification hiện có. Chưa triển khai Send feedback hoặc liên kết resubmission.

API lịch sử theo Job xác minh quyền, cursor cùng scope, giới hạn tối đa 50 entries; timestamp/UUID seek lấy từ PostgreSQL gốc. Owner chỉ xem kết quả nếu không thuộc cặp, vẫn có quyền cấu hình ngưỡng riêng.


## Hàng đợi theo Job

Reader hàng đợi dùng SQL contracts jobs/qc-matrix do app ghép, xác thực session và assignment trước tổng hợp. Scope ghi hiện hành chỉ gồm submission pending, cắt presence và phân biệt ô chưa QC/open/fixed/verified. Transaction repeatable read/read only giữ trang và tổng nhất quán; count không bị cursor giới hạn. Không thêm schema/index/migration trong thay đổi này. Scope/định vị Matrix được lấy lại tại server, không tin track/frame từ URL. Chi tiết transport/giới hạn tại [realtime](realtime.md).
