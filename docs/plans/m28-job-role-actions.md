# M28 — Action theo phân công Job và lịch sử thao tác

Ngày: 2026-11-09. Trạng thái: hoàn tất 2026-11-09; người dùng đã xác nhận workflow.

## Phạm vi

Theo yêu cầu người dùng: Annotator hoàn thành toàn bộ một ID bằng checkbox bên dưới bảng, báo sửa các ô có lỗi và có log. QC chỉ ghi lỗi trên ID đã hoàn thành. Người không thuộc cặp được gán chỉ xem nếu quyền truy cập Job cho phép. Tuân thủ [kiến trúc](../ARCHITECTURE.md); không cấp quyền thao tác theo role nhóm đơn thuần hoặc quyền owner.

## Quyết định đã xác nhận

- Done gom ID; đủ số lượng cấu hình mới gửi QC. Owner đặt ngưỡng theo Job, mặc định 1 ID, từ 1 đến 50 theo giới hạn lượt gửi hiện có. Annotator được gửi sớm phần Done chưa đủ ngưỡng.
- Done là toàn bộ các ranges thật của một ID, không phải chỉ cửa sổ 200 frame đang hiển thị; không tạo ID từ objectCount hoặc lấp khoảng trống.
- Báo đã sửa giữ mã lỗi cũ; QC xác nhận lại. Owner không thuộc cặp chỉ xem kết quả và đặt ngưỡng.
- Điều chỉnh ngưỡng được lưu/log; các ID đang Done được gửi khi Annotator Done thêm hoặc bấm gửi sớm. Không dùng session owner để gửi thay Annotator.

## Cách thực hiện

- T1: API đọc lịch sử theo Job, giới hạn trang, cursor kiểm tra trong scope, actor/thời gian/trước–sau. Dùng activity hiện có; quyền qua jobs access contract.
- T2: Bổ sung trạng thái ID, API mutation với revision/idempotency, log và domain write cùng transaction. QC chỉ ghi trên ID hoàn thành; Annotator chỉ có action của mình; server kiểm tra lại mọi request.
- T3: Hook queries/mutations và tương tác riêng, UI checkbox/action bên dưới bảng, editor theo quyền, hiển thị lịch sử và lưu sau refresh.
- T4: Unit validation/quyền; integration DB test riêng cho quyền, revision/retry, rollback log; E2E hai session và owner chỉ xem. Lint/typecheck/test/build/E2E trên source hiện tại.

## Điểm tích hợp

Giữ MatrixGrid trung lập domain, nhận khả năng tương tác qua props. Jobs sở hữu hoàn thành ID; QC Matrix sở hữu kết quả ô; activity sở hữu log qua contract. Không import repository riêng giữa các features hoặc thêm dịch vụ realtime ngoài phạm vi.

## Triển khai

Migration 0011 thêm `qc_batch_size`, `workflow_revision` trên Job và `annotation_state`/`revision` trên Track. Không đánh dấu Done dữ liệu cũ tự động. Bổ sung mã O vào catalog các nhóm đã có và seed nhóm mới; chú giải/editor cùng đọc catalog DB để mã đã chọn có FK hợp lệ.

Workflow submissions gọi các contract transaction của jobs; hoàn thành ID, tạo các lượt gửi (chia nếu vượt 200 ranges), log và durable notification commit cùng nhau. QC Matrix dùng kết quả theo submission hiện có, chỉ ghi vào frame thuộc ID đã gửi và lượt pending. Fix/verify diễn ra trực tiếp trên lượt đang mở; giữ mã lỗi cũ, tăng revision và log, chưa triển khai full Send feedback/resubmission của M12 hoặc SSE.

API đọc vùng tối đa 200 frame × 50 ID và 2 MiB, có cursor; lịch sử tối đa 50 entries/trang. Grid đọc dữ liệu lưu, không đổi giá trị trước khi server chấp nhận; refetch theo mutation và mỗi 10 giây khi mở Job. Đây là HTTP polling, không phải SSE.

## Kiểm chứng

- `pnpm lint`, `pnpm typecheck`, `pnpm build`: đạt trên source cuối; không thêm dependency hoặc thay lockfile.
- `pnpm test`: 12 files, 33 tests đạt. Unit mới kiểm tra transition theo quyền, giữ mã lỗi, không tự coi ô trống đã QC và validation payload.
- `TEST_DATABASE_URL=…/framerelay_test pnpm test:integration`: 13/13 đạt sau thay đổi cuối, gồm authorization/revision/retry/concurrency, gửi theo ngưỡng/gửi sớm, log nguyên tử và API đọc Matrix hiện có.
- `AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e`: lượt cuối 20 đạt, 6 prototype skip đúng cấu hình, 55,6 giây; desktop và narrow. Hành trình role mới đạt 2/2, kiểm tra owner chỉ xem, cấu hình, Done, tự gửi/gửi sớm, QC nhiều mã/Escape/refresh, sửa/xác nhận và lịch sử.
- Lượt E2E đầu phát hiện vùng action chiếm chỗ trên viewport hẹp và checkbox bất đồng bộ; sửa giới hạn chiều cao footer/feedback khi lưu. Bài kiểm thử chờ editor sẵn sàng trước Escape, không bấm xuyên popup hoặc dùng force.
- Prettier các source/tests thay đổi, `git diff --check` và liên kết tài liệu nội bộ: đạt.
- Migration 0011 đã áp dụng thành công DB test và DB local; lệnh local kiểm tra hostname loopback trước khi migrate. Không xóa/backfill trạng thái Done của dữ liệu cũ.

Giới hạn giữ nguyên: API Track vẫn phục vụ khai báo ID/ranges thật, không tạo ID từ số lượng object; không có công cụ vẽ/sửa Annotation trong app. Các action sửa ở đây là báo đã sửa và xác nhận QC. Full Send feedback/resubmission và SSE thuộc milestones riêng, chưa triển khai trong đợt này.

## Bổ sung hiển thị lỗi — 2026-11-09

Theo phản hồi trên Job demo: lỗi nằm cuối footer cuộn nên khó thấy, thông báo overlap thiếu ID và chưa giải thích checkbox rollback. Sửa feedback bằng Alert ngay dưới bảng, giới hạn chiều cao có cuộn riêng trên màn hình thấp, có đóng/tải lại; hiển thị một trạng thái của thao tác gần nhất. API bổ sung code/context xung đột đã scope theo Job (ID, khoảng giao nhau); client validate context trước khi render. Giữ nguyên authorization, transaction, quy tắc overlap và dữ liệu hiện tại. Kiểm chứng conflict thật qua integration và E2E desktop/narrow, gồm checkbox trở về chưa Done và lỗi không bị trộn với thông báo thành công cũ.


Kết quả bổ sung feedback: lint/typecheck/build đạt; 37 unit tests, 13 integration tests và lượt E2E cuối 22 đạt/6 prototype skip (59,2 giây). E2E conflict mới đạt desktop/narrow, xác nhận ID/frame giao nhau đúng, lỗi nhìn thấy, link và nút đóng trong viewport, không có success cũ, checkbox rollback và thao tác ID khác vẫn thành công. Kiểm tra ảnh narrow sau cùng: nội dung ngắn, nút xử lý cố định, chỉ phần mô tả cuộn khi cần; Alert thay controls khi có lỗi, tối đa 28dvh. Giữ nguyên quy tắc pending overlap; không thay schema/migration hoặc dữ liệu local. Next dev cổng 3000 đã khởi động lại sau thay đổi HTTP error contract.
