# Quyết định kỹ thuật và nghiệp vụ

## Đã chốt trong setup

- Một ứng dụng tại root, pnpm 12.4.1; Node 24.21.0 LTS; Next.js 16.4.5 App Router, React/React DOM 19.3.0. Dependencies trực tiếp khóa exact trong package.json và pnpm-lock.yaml.
- Docker Node `24.21.0-alpine`, PostgreSQL `17.6-alpine`; PostgreSQL 17 được chọn cho cấu trúc volume ổn định `/var/lib/postgresql/data`.
- Giữ nguyên stack và local-only deployment. Không cloud, Redis, WebSocket hoặc ORM khác.
- Tài liệu sản phẩm/kế hoạch ở `docs/`; mẫu Stitch ở `design/` với tên chức năng; không đưa HTML tham khảo có CDN vào app runtime.
- Dùng native collaboration runtime; gọi thử QA/doc agent thành công (xem docs/agents/README.md). Markdown không tự đăng ký agent.
- Schema hiện chỉ có `infrastructure_checks`, migration Drizzle versioned. Auth dependency được cài, chưa có route/session giả. Auth/Postgres skills cài khi bắt đầu nghiệp vụ tương ứng.
- Migration chạy one-shot service và hoàn tất trước app; chỉ app publish localhost mặc định. DB test dùng project Compose, database và storage riêng.

## Tổ chức mã nguồn sau setup

- Dùng feature-based với chiều phụ thuộc app → features → shared. Bản đồ hiện tại và ranh giới tại [ARCHITECTURE.md](ARCHITECTURE.md); tiến độ tại [ROADMAP.md](ROADMAP.md).
- Auth, domain schemas/services/repositories thuộc feature sở hữu; shared chỉ chứa hạ tầng và UI dùng chung. Không tạo trước features rỗng.

## Tổ chức tài liệu — đã chốt 2026-11-09

- Bối cảnh: yêu cầu, hướng dẫn kỹ thuật và hồ sơ setup nằm chung cấp đầu, thiếu chỉ mục và nơi cập nhật thống nhất.
- Lựa chọn: phân nhóm `product/`, `engineering/`, `agents/`, `plans/`, `archive/`; giữ architecture, roadmap và decision log ở cấp đầu. [Chỉ mục tài liệu](README.md) sở hữu quy tắc tổ chức và điều hướng.
- Tác động: cập nhật đường dẫn tham chiếu trong repository; hồ sơ setup giữ nguyên ý nghĩa lịch sử, milestone plans giữ trong `plans/`. Không đổi stack hoặc quyết định nghiệp vụ.

## Workflow và phạm vi Job — xác nhận một phần 2026-11-09

- Bối cảnh: người dùng làm rõ workflow và cấu trúc khi rà soát M07; các lựa chọn dưới đây thay phần mô tả cũ tương ứng, chưa có code nghiệp vụ.
- Đã chốt: Group có nhiều Job; mỗi Job thuộc một Annotator và một QC/reviewer. Tập trung MVP ở Job; không xây thêm tầng Project trong đợt này. Các lượt gửi thuộc Job; thay lựa chọn cũ chọn QC tùy ý ở mỗi submission bằng cặp được gán cho Job.
- Đã chốt: Annotator gửi theo từng lượt, QC kiểm tra và trả feedback; Annotator sửa rồi gửi kiểm tra lại. QC phải kiểm tra lại sau sửa; Annotator đánh dấu đã sửa không đồng nghĩa QC đã xác nhận đạt.
- Đã chốt: phải có log cho vòng gửi/kiểm tra/phản hồi/sửa/kiểm tra lại. Đề xuất lưu người thao tác, thời điểm, Job, lượt gửi/ô liên quan, hành động và thay đổi trước/sau; mức chi tiết và quyền xem còn cần xác nhận. Đây là lịch sử cộng tác, không phải version nội dung Annotation.
- Đã chốt: frame bắt đầu mặc định 0 và nhập được theo từng Track/range; một Track không bắt buộc xuất hiện từ đầu Job. Chưa chốt hai đầu range và cách biểu diễn Track xuất hiện ngắt quãng.
- Đã chốt: mọi tài khoản có quyền nền như nhau bên ngoài nhóm; quyền nghiệp vụ khác nhau theo membership của từng nhóm, không tự thêm global admin.
- Đề xuất từ người dùng: role trong nhóm gồm người tạo nhóm, Annotator và QC. Quyền cụ thể của người tạo, khả năng kiêm role và quyền tạo/gán Job còn mở.
- Tác động: cập nhật yêu cầu, roadmap và các plan M07–M14; giữ nguyên kiến trúc hiện trạng vì chưa triển khai. Cấu hình override ở Project trong yêu cầu cũ cần xác nhận bỏ hoặc chuyển xuống Job, không tự coi đã chốt.

## Lượt gửi, range và quyền người tạo — đã chốt 2026-11-09

- Bối cảnh: người dùng đồng ý các gợi ý sau khi làm rõ workflow Job. Phần này thay trạng thái còn mở tương ứng trong mục xác nhận một phần phía trên.
- Không gửi trùng cùng Track/frame đang chờ QC, kể cả đang chờ kiểm tra lại; phần mới không chồng vẫn gửi được. Sau khi QC trả lỗi, Annotator được gửi lại phần đã sửa để QC kiểm tra lại. Không tự cắt hoặc âm thầm bỏ phần overlap trong request; cách trình bày validation chi tiết sẽ được xác định khi thiết kế form.
- Ví dụ: Track 5 / 20–40 đang chờ QC thì lượt mới 30–50 có phần 30–40 bị chồng; có thể gửi riêng 41–50. Track khác có cùng frame không bị coi là trùng chỉ vì chung frame index.
- Range đóng hai đầu: 20–40 gồm 21 frame. Giá trị bắt đầu mặc định 0, có thể sửa theo Track thực tế.
- Hoãn toàn bộ lời nhắc theo ngưỡng Object/frame và cấu hình kế thừa/override khỏi MVP. Annotator gửi chủ động; OR/AND và cách đếm frame cho lời nhắc không còn chặn MVP. Quyết định này thay yêu cầu nhắc Group/Project ở bản cũ.
- Người tạo nhóm được thêm thành viên, tạo Job và gán cặp Annotator–QC. Không suy rộng thành quyền global admin, quyền xóa dữ liệu hoặc quyền thay kết quả QC. Quyền sửa assignment đã tồn tại, kiêm role và cơ chế thêm thành viên cụ thể còn mở.
- Tác động: cập nhật yêu cầu, roadmap và milestone plans. Không có thay đổi source, schema hoặc runtime.

## Matrix, feedback và kiểm tra lại — đã chốt 2026-11-09

Người dùng xác nhận phương án đề xuất; thay các điểm còn mở của M12:

- QC được gán lưu dần kết quả khi lượt đang pending, chỉ gửi feedback khi toàn bộ ô trong phạm vi lượt gửi đã được kiểm tra. Không lỗi thì accepted; còn lỗi thì changes_requested. Ô vắng kết quả là chưa QC, không tự suy ra không lỗi.
- Cho phép đánh dấu vùng được chọn là không lỗi bằng thao tác chủ động; không âm thầm xóa mã lỗi đã ghi. UI dùng lựa chọn phạm vi rõ ràng, không phụ thuộc tính năng chọn vùng Enterprise của AG Grid.
- Annotator được gán báo đã sửa sau feedback, giữ nguyên mã lỗi cũ. Đã sửa chưa phải QC xác nhận đạt. Owner xem mọi Job/log; chỉ thao tác nghiệp vụ nếu là người được gán phù hợp. Thành viên khác không truy cập Job không được gán.
- Sau feedback khóa kết quả QC của lượt đó; Annotator vẫn được cập nhật trạng thái xử lý theo quyền. Kiểm tra lại tạo submission mới liên kết lượt trước, giữ lịch sử kết quả từng lượt; không phải version nội dung Annotation.
- Cho gửi kiểm tra lại một phần đã sửa, phần lỗi chưa sửa vẫn cần xử lý. Phần đang chờ QC/kiểm tra lại tiếp tục chặn gửi trùng; không tự cắt overlap.
- Activity lưu người, thời điểm và thay đổi trước/sau. Ghi ô không gửi notification; các hành động gửi QC/kiểm tra lại/feedback ghi dữ liệu và thông báo nguyên tử, có idempotency.

## Mục tiêu nghiệm thu realtime — đã chốt 2026-11-09

- Mục tiêu 10 người dùng × 2 tab, tổng 20 kết nối trên máy local. Ít nhất 95% thông báo hiển thị trong 2 giây, đo từ thời điểm transaction commit đến khi UI người nhận hiển thị.
- Offline/restart phải tự tải bù, không mất thông báo hợp lệ hoặc hiển thị trùng. Kiểm tra tách người nhận/quyền Job, thu hồi kết nối khi đóng tab và bộ đệm hữu hạn cho client chậm.
- Ghi cấu hình máy, số lượng/tần suất thông báo và điều kiện chạy trước phép đo. Đây là mục tiêu kiểm thử đã chốt, chưa phải năng lực đã đo hoặc nghiệm thu.
- Giữ HTTP mutations + SSE + PostgreSQL LISTEN/NOTIFY. SSE đã chạy cho `submission.ready`; nghiệm thu feedback hai chiều của M13 cần workflow M12.

## Chưa chốt — chặn phần nghiệp vụ liên quan

Không còn quyết định đang mở trong phạm vi M07/M12/M13 đã rà soát. M07 cần đối chiếu acceptance và ghi bằng chứng trước khi đóng milestone; quyết định đã chốt không đồng nghĩa feature đã triển khai.

## Tài khoản, membership và dữ liệu Job — đã chốt 2026-11-09

Người dùng xác nhận các phương án sau trong phiên triển khai M09 trở đi; thay các câu hỏi mở tương ứng phía trên:

- Tự đăng ký email/password trên máy local. Người tạo nhóm thêm tài khoản đã tồn tại bằng email; không dùng email invite hoặc dịch vụ gửi thư.
- Thành viên có thể kiêm Annotator và QC; hai người trong cùng Job phải khác nhau. MVP chưa cho rời nhóm, đổi role hoặc đổi cặp khi đã có Job liên quan.
- Job có frame đầu/cuối bắt buộc, đầu mặc định 0. Track có nhiều range rời nhau; chuẩn hóa bằng gộp range trùng hoặc liền nhau.
- Activity lưu người, thời điểm, hành động và trước/sau mã lỗi/trạng thái. Người tạo nhóm xem mọi Job; Annotator/QC chỉ xem Job được gán và log của Job đó.
- Seed danh mục lỗi tham khảo trong yêu cầu MVP làm dữ liệu khởi đầu, không hard-code logic theo mã.

Mục tiêu tải realtime đã chốt ở trên; cấu hình máy đo phải được ghi trước phép đo M13. Không coi kết quả prototype Matrix là số đo SSE.

## Dashboard tổng quan minh họa — đã chốt 2026-11-09

- Người dùng yêu cầu bổ sung tổng quan số người, Job, Task và Group bằng Recharts; đã duyệt dữ liệu minh họa để xem trước UI trước khi nối backend.
- Task trong dashboard là một lượt gửi QC (Submission), bao gồm lượt gửi lại sau sửa; không thêm thực thể Task riêng.
- Phạm vi bổ sung này thay quyết định hoãn toàn bộ dashboard ở yêu cầu cũ, chỉ áp dụng giao diện tổng quan minh họa. Thống kê năng suất, tỷ lệ lỗi và KPI nâng cao vẫn hoãn.
- Trạng thái mẫu “Chờ QC”, “Cần sửa”, “Đã QC” chưa xác lập state machine nghiệp vụ. “Đã QC” không đồng nghĩa Job hoàn tất hoặc không lỗi. Dữ liệu thật phải tuân thủ session, membership và đếm user phân biệt; không suy ra quyền global admin từ dashboard.

## Vai trò thành viên loại trừ nhau — cập nhật theo phản hồi 2026-11-09

Người dùng yêu cầu người đã là Annotator không được chọn làm QC. Quyết định này thay khả năng kiêm hai vai trò trước đó: hai danh sách khi tạo nhóm loại trừ nhau; API tạo nhóm, thêm thành viên và đổi vai trò đều từ chối kiêm Annotator/QC. Owner vẫn có thể chưa nhận vai trò nghiệp vụ. Không tự sửa dữ liệu membership cũ hoặc các Job đã phân công; màn hình vẫn đọc được các bản ghi lịch sử đó.

## Group → Task → Job — thay thế workflow cũ, 2026-11-09

- Người dùng yêu cầu Group chứa nhiều Task, mỗi Task chứa nhiều Job. Task là thực thể riêng; thay mô hình Group tạo Job trực tiếp và cách gọi Submission là Task ở dashboard trước đó.
- Owner tạo Task, sau đó chọn Task để tạo Job và gán một Annotator cùng một QC khác nhau. QA/QC trong yêu cầu dùng role `qc` hiện có; không thêm role QA riêng.
- Trang `/groups/[groupId]` chỉ quản lý Task/Job và phân công Job. Quản lý thành viên chuyển tới `/groups/[groupId]/members`, truy cập bằng liên kết riêng. Form thêm thành viên dùng lại bộ chọn tài khoản theo vai trò của form tạo nhóm.
- Task không có assignment riêng. Owner xem toàn bộ; thành viên chỉ thấy Task có Job được gán đúng role hiện tại và chỉ thấy Job được phép xem. Task chưa có Job chỉ hiện cho owner.
- Job cũ được gắn vào một Task “Công việc hiện có” của mỗi Group có Job. Giữ nguyên ID, cặp người, Track, lượt gửi và thông báo; không sửa lịch sử phân công.
- Dashboard vẫn dùng dữ liệu minh họa, đổi nhãn số lượt gửi QC cho đúng nghĩa; chưa bổ sung số lượng Task thật hoặc suy diễn trạng thái Task từ lượt gửi.

## Form tạo Job nhập số lượng — 2026-11-09

Theo yêu cầu người dùng, bỏ hai ô frame đầu/cuối, thay bằng số lượng object và số lượng frames; thêm placeholder và chuyển native select sang shared Select. Triển khai giữ quy ước frame bắt đầu 0: N frames ứng với 0…N−1. Lưu số lượng object khai báo riêng, không suy diễn thành các Track/ranges tồn tại. Job cũ chưa có số lượng giữ null.


## Gỡ giao diện Job cũ và đưa đường dẫn vào Group — 2026-11-09

Người dùng yêu cầu mở Job trong ngữ cảnh Groups và loại bỏ toàn bộ giao diện cũ của `/jobs/[id]` để chuẩn bị giao diện mới. Đường dẫn chính chuyển thành `/groups/[groupId]/jobs/[jobId]`; URL cũ chuyển tiếp, giữ dữ liệu và API. Tạm thời trang Job chỉ có khung ứng dụng/breadcrumb, chưa có form gửi QC, lịch sử hoặc quản lý Track. Giao diện thay thế cần yêu cầu tiếp theo của người dùng.

## Ma trận thông tin Job — 2026-11-09

Người dùng yêu cầu thay trang trống bằng bảng theo ảnh, có ID, Class và các cột frame tính từ số lượng nhập khi tạo Job. Hiển thị 12 mã S/K/Z/H/J/T/D/F/M/P/A/O theo mô tả người dùng; trước mắt danh mục hard-code, chuyển sang database ở bước sau. Thay lựa chọn dùng catalog DB cho chú giải của màn hình này; không thay dữ liệu catalog đang lưu hoặc API cũ. UI chỉ đọc Track/ranges thật, phân biệt chưa QC với không lỗi; không tự tạo Track từ số lượng object.


## Hoàn thành ID, ngưỡng gửi QC và sửa lỗi theo phân công — đã chốt 2026-11-09

Theo yêu cầu và phản hồi người dùng, Annotator được gán đánh dấu Done toàn bộ một ID. Các ID Done được gom; đạt ngưỡng theo Job mới gửi sang QC. Owner đặt ngưỡng, mặc định 1 ID; Annotator có nút gửi sớm phần chưa đủ ngưỡng. Bổ sung này thay quyết định hoãn toàn bộ ngưỡng cho phạm vi số ID; không thêm ngưỡng frame, OR/AND hoặc kế thừa cấu hình.

QC được gán chỉ ghi lỗi trên ID Done đã gửi. Annotator báo đã sửa từng ô, giữ nguyên mã lỗi; QC xác nhận lại. Người không thuộc cặp không có action ghi kết quả; owner vẫn quản lý ngưỡng đã được xác nhận. Mỗi thao tác thay đổi trạng thái/kết quả có log người/thời gian/trước–sau lưu cùng transaction. Không suy quyền thao tác từ role ở Job khác.

Danh mục lỗi của màn hình chuyển từ nháp hard-code sang catalog DB để lưu kết quả với FK. Giữ 12 mã hiện tại, seed bổ sung O cho nhóm cũ và mới; không dùng mã cụ thể làm điều kiện phân quyền hoặc workflow.


## 2026-11-09 — ID theo objectCount và check cuối hàng

Theo yêu cầu mới, bảng Job bỏ Class, dùng dãy ID 1…objectCount, checkbox Hoàn thành ghim bên phải mỗi hàng; gửi các ID đã xong bằng workflow ngưỡng/gửi sớm hiện hữu. Quyết định này thay phần M26/M28 không tạo ID từ objectCount và checkbox/footer Select. ID mới mặc định toàn bộ frame Job, ID/ranges/kết quả đã có giữ nguyên; Job cũ thiếu objectCount vẫn dùng Track thật. Khởi tạo lười theo trang hữu hạn trong transaction đã kiểm tra quyền, không tạo toàn bộ số lượng lớn khi tạo Job.


## Tiến độ Annotation theo frame và thêm ID — 2026-11-09

Theo yêu cầu người dùng, Annotator thêm ID ngay tại bảng Job, hoàn thành từng ID hoặc từng frame/khoảng frame mà không chờ toàn bộ ID trong Job. Thay quy tắc chỉ Done toàn ID: lưu Chưa làm/Hoàn thành riêng với Chưa QC/kết quả QC; chỉ phần hoàn thành được gửi theo ngưỡng số ID hiện có hoặc gửi sớm. Phần chưa gửi được đưa về Chưa làm; phần đã gửi giữ lịch sử và tiếp tục luồng QC/sửa/xác nhận. Với Job có objectCount, thêm ID số kế tiếp tăng số lượng trong cùng transaction; không đổi các ID/ranges cũ.


## 2026-11-09 — Phạm vi xuất hiện của object

Người dùng chọn khai báo phạm vi xuất hiện cho ID thay vì suy phạm vi từ các frame đã đánh dấu hoàn thành. Một ID có thể xuất hiện ở một hoặc nhiều khoảng rời nhau; checkbox hoàn thành chỉ xét các khoảng đã khai báo. Ví dụ 4–8 chỉ có 5 frame áp dụng; các frame ngoài đó không gửi QC. Annotator được gán sửa phạm vi của ID hiện hữu; thay thế quy tắc trước đây không cho sửa ranges. Frame hoàn thành chờ gửi và đã gửi phải nằm trong phạm vi mới; phần chưa gửi có thể đưa về Chưa làm trước khi loại. Không tự sửa dữ liệu cũ hoặc bỏ lịch sử QC. ID sinh mặc định từ objectCount vẫn dùng toàn Job tới khi được khai báo lại.


## 2026-11-09 — Thao tác trực tiếp trên từng ô thay nhập phạm vi

Người dùng phản hồi object xuất hiện xen kẽ khiến nhập khoảng thủ công bất tiện và yêu cầu bỏ dialog, bấm ô là đổi trạng thái. Quyết định này thay phương án M37: UI chỉ click/Enter từng frame để hoàn thành hoặc hoàn tác trước khi gửi, không yêu cầu khai báo lại ranges. Giữ checkbox hoàn thành toàn hàng theo nhắc lại của người dùng; chọn tất cả và chọn lẻ cùng tồn tại. Cột cuối kèm số frame chờ gửi/đã gửi. Không suy frame chưa chọn là hoàn thành; ngưỡng/gửi sớm và kiểm tra quyền/revision giữ nguyên. Phần đã gửi QC không được hoàn tác qua click. Gỡ API/UI presence vừa thêm, bảo toàn dữ liệu và log cũ.


## M42 — Contract hàng đợi đang chờ duyệt mẫu, 2026-11-10

Người dùng yêu cầu thực hiện [M42](plans/m42-work-queue-browser-notifications.md). Đã dựng mẫu T1 với fixture theo Job, lịch sử theo lượt gửi, open/fixed/verified và assignment theo từng nhóm. Bảng contract cùng lệnh xem mẫu nằm trong kế hoạch; chưa coi contract/giao diện này là quyết định đã chốt trước khi người dùng xem và duyệt. Sau cổng duyệt mới nối dữ liệu thật theo T2; Đợt A là phạm vi đề xuất, Web Push Đợt B cần duyệt riêng. Chưa thay workflow feedback M12 hoặc trạng thái triển khai M13.


## M42 — Tiếp tục theo Đợt A, 2026-11-11

Sau khi nhận mẫu T1, người dùng yêu cầu tiếp tục triển khai và chọn phương án thực hiện phù hợp nhất. Triển khai hàng đợi theo Job và trạng thái ô hiện hành, lịch sử theo lượt gửi; owner không thuộc cặp không có việc cá nhân. Mặc định “Cần tôi xử lý” là hợp phân biệt các Job cần QC/sửa theo assignment từng nhóm; các bộ lọc riêng vẫn có sẵn.

Thực hiện Đợt A với SSE/LISTEN cho `submission.ready`, notification desktop khi còn tab, gom cùng Job 3 giây và chỉ nhắc event không quá 5 phút; hàng đợi hiển thị refetch 30 giây để bù thay đổi ô chưa có event. Cho phép thực hiện transport M13 trước khi hoàn thành workflow feedback M12; nghiệm thu hai chiều M13 vẫn phụ thuộc M12. Không tự triển khai Web Push Đợt B, không coi popup hệ điều hành là exactly-once.

## Ghi chú riêng theo ID và tiến độ annotation — 2026-11-15

Người dùng xác nhận mỗi ID có hai ghi chú riêng Annotator và QC, không thêm ghi chú chung Job. Mỗi người sửa phần thuộc vai trò được gán, cả cặp và owner có quyền xem theo Job. Progress chỉ tính ID đã hoàn thành annotation trên tổng ID; ID hoàn thành một phần chưa được tính, ID đã gửi QC vẫn tính nếu toàn bộ phạm vi đã hoàn thành. Cấu hình batch tiếp tục do owner quản lý; cần hiển thị dễ nhận biết trên toolbar.

## M45 — Phạm vi đồng bộ dữ liệu Job, 2026-12-22

Người dùng chọn làm riêng phần đồng bộ dữ liệu Job giữa những người cùng xem, tách khỏi workflow feedback M12. Giữ quyết định sửa ô không tạo notification: tín hiệu đồng bộ không vào chuông, không tạo popup. M45 dùng chung endpoint SSE, kênh PostgreSQL riêng chỉ mang UUID Job và tải bù query đang mở khi kết nối lại. Phạm vi và ngưỡng đo được ghi tại [kế hoạch M45](plans/m45-job-data-sync.md).

## Ngưỡng ID trọn vẹn và Gửi luôn — đã chốt 2026-12-22

Người dùng đồng ý [bổ sung M45](plans/m45-batch-sync.md): ngưỡng chỉ đếm ID đã hoàn thành toàn bộ frame tồn tại, thay cách đếm ID có ít nhất một frame chờ của M34. Annotator có Gửi luôn cho mọi phần đã hoàn thành. Tiến độ chưa gửi chỉ đồng bộ realtime giữa các tab của Annotator; QC và owner nhận khi có lượt gửi, tải lại hoặc polling. Quy mô sử dụng khoảng 2–3 người mỗi Job.

## Tạm ẩn ghi chú Annotator trên bảng Job — 2026-12-22

Người dùng yêu cầu chỉ hiện cột ghi chú QC vì hai cột chiếm nhiều diện tích. Ghi chú Annotator không xóa: bảng DB, API, quyền và lịch sử hoạt động giữ nguyên, chỉ không có chỗ nhập/xem trên bảng cho đến khi bật lại. Điều này tạm thay phần hiển thị của quyết định 2026-11-15.
