# M44 — Ghi chú ID, cấu hình batch và tiến độ Job

Trạng thái: hoàn tất và kiểm chứng ngày 2026-11-15 theo yêu cầu người dùng. Ranh giới hiện hành tại [kiến trúc](../ARCHITECTURE.md).

## Phạm vi và cách thực hiện

- Mỗi ID có hai ghi chú riêng Annotator/QC, cả cặp và owner xem được; chỉ người được gán đúng vai trò sửa phần của mình. Lưu văn bản tối đa 1000 ký tự, revision độc lập theo ID/vai trò; retry cùng nội dung không thêm log. Ghi chú và activity commit nguyên tử. Không gửi notification cho mỗi lần sửa ghi chú.
- Bổ sung bảng `job_track_notes` trong schema jobs, FK cascade theo Track; không đổi revision tiến độ hoặc dữ liệu cũ. API PATCH mỏng, service jobs kiểm tra session/assignment/Track/revision dưới khóa Job. Contract đọc hẹp được reader QC Matrix gọi để ghép tối đa 100 ghi chú/trang; client hợp các trang khi cuộn.
- Tiến độ annotation đếm ID có toàn bộ presence được phủ bởi hợp readyRanges/sentRanges, không dùng annotationState (trạng thái này cũng chứa ID chỉ hoàn thành một phần). Tổng gồm ID khai báo lười chưa tạo và Track legacy; tổng hợp PostgreSQL theo khoảng, độc lập cursor/vùng frame, không liệt kê từng frame.
- Cấu hình batch hiện hữu bị thu thành icon và giới hạn owner. Hiện nhãn rõ trên nút owner, giữ ngưỡng/chờ gửi dễ thấy; giữ quyền backend hiện tại. Gửi sớm là action toàn Job, bỏ phụ thuộc ID được chọn.
- Hai cột ghi chú không ghim để giữ chỗ cho frame trên mobile; mở dialog xem/sửa bằng nút hoặc bàn phím. Nháp không bị polling ghi đè, lỗi giữ nội dung; conflict yêu cầu tải bản mới. UI dùng Tailwind và shadcn sẵn có.

## Tasks và kiểm chứng

- T1: Schema/API/contract ghi chú và tổng hợp tiến độ; integration DB test riêng cho quyền, revision, retry, rollback, hai vai trò độc lập, phân trang và khoảng frame lớn.
- T2: Cột ghi chú/dialog, progress và nhãn batch; E2E source mới desktop/narrow kiểm tra lưu/refresh/cặp cùng xem, chỉ sửa đúng phần, tiến độ toàn Job và batch/gửi sớm.
- T3: lint, typecheck, unit, build, integration và E2E liên quan; cập nhật architecture/roadmap/testing với bằng chứng thực tế.

## Kết quả kiểm chứng — 2026-11-15

- `pnpm lint`, `pnpm typecheck`, `pnpm test`: đạt; unit hiện cấu hình phát hiện 7 file/16 bài.
- `pnpm build`: đạt, có route PATCH notes mới; không thay dependencies/lockfile.
- `TEST_DATABASE_URL=…/framerelay_test pnpm test:integration`: 19 bài đạt. Bài M44 kiểm tra hai vai trò, giới hạn, retry, sửa đồng thời, rollback, tổng 120 ID và Track legacy hơn 2 tỷ frame. Đã chạy lại bài M44 sau khi reader dùng access mới lấy dưới khóa Job.
- `AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e tests/e2e/matrix-notes-progress.spec.ts tests/e2e/matrix-layout.spec.ts tests/e2e/annotation-progress.spec.ts tests/e2e/job-role-actions.spec.ts tests/e2e/job-error-feedback.spec.ts --workers=2`: 10 bài đạt trên source hiện tại. Đã xem ảnh desktop/narrow; không tràn ngang trang, bảng giữ vùng cuộn riêng.
- Đã cập nhật kiểm tra câu chữ summary và membership class sau chuyển Tailwind; bố cục nay kiểm tra frame cuối trước hai cột ghi chú, rồi cuộn tới QC/completion trên mobile. Không bỏ kiểm tra hành vi nghiệp vụ.
- `pnpm db:migrate`: hoàn tất trên PostgreSQL local, thêm bảng ghi chú; giữ dữ liệu tiến độ/kết quả đã có.
- Giới hạn: chưa chạy toàn bộ E2E ngoài phạm vi; không thêm workflow feedback/resubmission hoặc realtime cho từng lần sửa ghi chú. Hai tab lấy cập nhật qua polling/refetch hiện hữu.


## T4 — Chuyển tiến độ sang header Job, 2026-11-15

Theo phản hồi sau nghiệm thu, chuyển progress sang khoảng trống bên phải tên/thông tin Job qua slot actions của PageHeader; mobile xuống hàng. Workspace giữ model Matrix chung cho header và bảng, không nhân đôi query hoặc đồng bộ qua effect. Kiểm tra lại vị trí header, không còn progress ở toolbar, cùng luồng note/progress và chiều cao grid trên desktop/narrow.

T4 đã đạt lint/typecheck, 16 unit và build; 2 E2E matrix-layout desktop/narrow và 2 E2E note/progress desktop/narrow đạt sau thay đổi. Đã bổ sung kiểm tra progress thuộc PageHeader, nằm bên phải tên Job trên desktop và phía dưới trên mobile. E2E mở ghi chú qua Enter để kiểm chứng keyboard và tránh bấm vào tâm cột đang bị phần ghim che trên viewport hẹp. Không đổi phép tính hoặc database; không chạy lại toàn bộ integration cho thay đổi bố cục này.


## T5 — Thiết kế lại cụm tiến độ, 2026-11-15

Theo phản hồi giao diện, làm rõ cấp bậc nhãn/số ID/tổng và phần trăm: cụm card gọn 352px trên desktop, badge phần trăm, thanh 6px bo tròn, trạng thái đủ ID có check. Mobile dùng bản gọn không khung để giữ chỗ cho Matrix. Giữ nguồn dữ liệu/cách đếm/vị trí header hiện hành; kiểm tra source desktop/narrow và ảnh sáng/tối.

T5 đã đạt lint/typecheck/16 unit/build, 2 layout E2E và 2 note/progress E2E desktop/narrow. Đã xem ảnh dark desktop; E2E chụp đủ sáng/tối cho cả desktop/narrow. Kiểm tra summary theo status thay vì span nhãn để phù hợp phân cấp chữ mới; giữ toàn bộ kiểm tra số liệu/lưu/gửi. Không thay DB hoặc cách tính tiến độ.

## T6 — Cân đối header và chia mốc tiến độ, 2026-11-15

Phản hồi tiếp theo yêu cầu chiều cao progress cân với tiêu đề và hiển thị mốc có màu riêng. Bỏ card cao, dùng cụm ngang gọn và căn giữa theo chiều dọc của header desktop; mobile tiếp tục xuống hàng. Người dùng yêu cầu đề xuất phương án tốt nhất: chọn mốc phần trăm annotation, giữ các bước QC làm thống kê nghiệp vụ riêng vì nhiều trạng thái có thể đồng thời tồn tại trong một Job. Màu đi kèm nhãn/mốc bằng chữ, không truyền đạt trạng thái chỉ bằng màu.

T6 đã đạt lint/typecheck/16 unit/build, 2 layout E2E và 2 note/progress E2E desktop/narrow; chạy lại note/progress sau bổ sung assertion mốc 0/25/50/75/100% và trạng thái Chưa bắt đầu. Đã xem ảnh dark desktop với 50%: hai chặng đầu có màu, hai chặng sau chưa tô, cụm progress và tiêu đề cân chiều cao. Chỉ một progressbar semantic; các thanh con aria-hidden.


## T7 — Xem chi tiết tiến độ khi bấm, 2026-11-15

Người dùng làm rõ nhu cầu là bấm để biết đã làm tới đâu và còn bao nhiêu %, đồng thời tạm bỏ màu sắc. Thay thiết kế mốc màu T6 bằng nút header gọn và popover có ID/phần trăm đã hoàn thành, ID/phần trăm còn lại, thanh đơn sắc và định nghĩa đủ frame. Phương án vòng cung chỉ được khảo sát, chưa triển khai và không dùng. Kiểm tra click/Enter, Escape/focus, số liệu 0/50%, sau gửi QC, viewport và theme.


Bổ sung T7: phản hồi trigger ban đầu chữ nhỏ/nhạt, bản tăng 28px lại quá lớn. Chốt triển khai nút ghost một dòng 13px, phần trăm semibold 14px, không khung nền thường trực; chiều cao 36px/44px coarse. Popover giữ thông tin chi tiết dễ đọc. Không đổi cách đếm hoặc API.

T7 hoàn tất: lint/typecheck/16 unit/build và 4 E2E source mới (note/progress + layout desktop/narrow) đạt. Test mở popover tại 0%/50%, xác minh phần trăm/số ID còn lại, Escape/focus và trạng thái sau gửi QC; có ảnh trigger gọn và popover dark. Đã xem ảnh trigger sau chỉnh cuối. Không chạy lại integration vì không thay DB/logic tổng hợp.

## T8 — Ghi chú đọc và sửa ngay trong bảng, 2026-11-15

Theo phản hồi thay thế Excel: bỏ dialog ghi chú; hiển thị toàn bộ nội dung nhiều dòng, cột mặc định 240px desktop/128px màn hình hẹp kéo rộng được và hàng tự giãn. Ô trống dùng dấu gạch nhẹ, chỉ hiện lời mời thêm khi hover/focus. Bấm hoặc Enter/Space trên ô đúng vai trò để sửa tại chỗ; Enter xuống dòng, Ctrl/Cmd+Enter lưu, Escape hủy; nút Lưu/Hủy chỉ xuất hiện trong ô đang sửa. Giữ một nháp ở hook cha để polling/virtualization không làm mất nội dung; lỗi/conflict vẫn giữ nháp và yêu cầu tải bản mới. Không đổi API/DB/quyền.

Tích hợp tại `job-note-columns`, editor ghi chú và `JobMatrix`; kiểm chứng E2E hai vai trò, nội dung xuống dòng đọc không cần mở, tự giãn hàng, lưu/refresh, Escape, phím tắt, conflict và nháp qua cuộn; desktop/narrow và ảnh sáng/tối. Chạy lint/typecheck/unit/build và E2E ghi chú/layout trên source hiện tại.

T8 hoàn tất: lint/typecheck, 16 unit, build và 4 E2E ghi chú/layout desktop/narrow đạt; kiểm tra nháp sau unmount renderer khi cuộn. Chạy lại 2 E2E ghi chú với assertion toàn ô ở trong viewport trước chụp ảnh đạt. Đã xem ảnh sáng desktop và tối desktop/narrow; panel cuộn trên màn hình hẹp để đọc đủ ghi chú. Không chạy integration vì không đổi DB/API/quyền.

## T9 — Làm lại hình thức vùng ghi chú, 2026-11-15

Phản hồi T8: thao tác đã hoạt động nhưng giao diện còn thô, editor giống form nhét vào bảng. Dùng hướng bảng tính gọn: ô trống để trắng, không lời mời thêm lặp; ghi chú chữ thường căn trái, nền vùng ghi chú dịu và đường phân cách rõ; header vai trò có nhãn nhỏ. Editor bỏ khung textarea lồng và nút chữ lớn; chỉ có ô nhập, nút biểu tượng lưu/hủy. Enter lưu, Shift+Enter xuống dòng, giữ Ctrl/Cmd+Enter và Escape. Hướng dẫn chung ở chân bảng, không lặp mỗi ô. Hai cột ghim phải từ viewport 1440px; màn hình nhỏ giữ cuộn ngang. Bảo toàn hai ghi chú/quyền/revision/nháp.

Kiểm chứng bằng E2E dữ liệu nhiều hàng và ghi chú hai vai trò, ảnh toàn bảng/editor sáng/tối, phím Enter/Shift+Enter, conflict và nháp qua virtualization; lint/typecheck/unit/build và các hành trình ghi chú/layout. Không đổi DB/API.

T9 hoàn tất: lint/typecheck, 16 unit, build và 4 E2E ghi chú/layout desktop/narrow đạt; chạy lại layout desktop sau thêm assertion hàng trống ≤34px/font 400 đạt. Đã xem ảnh toàn bảng 50 ID/20 frame với 8 ghi chú hai vai trò, 4 ID đã gửi, editor gọn và hai theme. Sửa thêm tương tác resize bỏ ghim bằng `pinned: null`, tránh AG Grid giữ trạng thái ghim cũ; controls lỗi wrap trên màn hình hẹp. Không đổi DB/API, không chạy lại integration.

## T10 — Input tự lưu và kéo kích thước bảng, 2026-11-15

Người dùng yêu cầu bỏ action lưu/hủy, ghi chú là input thông thường tự lưu debounce; tất cả hàng/cột kéo được kích thước. Thay editor một ô bằng textarea trực tiếp theo vai trò, debounce 700ms; blur flush sớm. Store theo Job/Track/vai trò giữ nháp qua virtualization/polling, tuần tự hóa request trong mỗi ô, cho gõ/chuyển ô khi request đang chạy. Writer trả revision đã commit (kể cả retry cùng nội dung) để lần lưu kế tiếp không dùng revision suy đoán. Lỗi dừng tự lưu, giữ nháp; retry khi lỗi mạng và tải bản mới khi conflict chỉ hiện trong trạng thái lỗi. Enter xuống dòng, không có nút lưu/hủy thường trực.

Thêm resize hàng tại mép dưới cột ID: pointer capture, kéo thay đổi toàn hàng, ArrowUp/Down chỉnh 8px và double-click/Home trở về chiều cao nội dung. Map kích thước theo ID trong instance grid, giữ qua refetch/cuộn; không lưu DB. Hàng mặc định đo ước lượng nội dung ghi chú, khi người dùng chọn chiều cao thì ưu tiên kích thước đó; textarea cuộn nội bộ nếu thu nhỏ. Bỏ autoHeight của cột note để nó không ghi đè chiều cao kéo. Mọi cột resizable, hạ min-width phù hợp và hiển thị tay nắm kéo rõ hơn.

WHERE: jobs note hook/store/cells và response service; qc-matrix grid, ID renderer, columns; completion column. VERIFY: unit store debounce/queue/retry/conflict, integration revision response/idempotency trên DB test, E2E autosave hai vai trò, gõ trong lúc lưu, blur, chuyển ô, xung đột/nháp qua cuộn, kéo rộng frame/note/completion và kéo cao hàng, lint/typecheck/test/build và ảnh desktop/narrow.

Điều chỉnh theo phản hồi trực tiếp T10: bỏ cả dòng trạng thái chờ/đang lưu/đã lưu; tự lưu hoàn toàn nền. Chỉ hiện lỗi thực tế và phục hồi khi cần, không tăng chiều cao hàng do trạng thái lưu.

Kiểm chứng T10: 22 unit đạt, integration notes (quyền/revision/idempotency/rollback) đạt trên DB test; E2E autosave desktop/narrow đạt cả request bị giữ khi gõ tiếp. Layout narrow đạt, layout desktop chạy lại đạt sau kiểm tra chiều cao/kéo ba loại cột và giữ kích thước qua tự lưu + GET refetch. Chiều rộng dùng initialWidth/initialFlex để không bị columnDefs đặt lại khi query cập nhật. Đã xem ảnh kéo hàng/cột và input không trạng thái.

T10 hoàn tất ngày 2026-11-15: lint/typecheck, 22 unit, integration notes và build cuối đạt. Ba hành trình E2E desktop/narrow đã đạt trong lượt đầy đủ; chạy lại layout desktop cuối đạt với kiểm tra giữ độ rộng sau PATCH và GET refetch. Chỉ hiện lỗi thực tế; không dòng trạng thái lưu. Không đổi schema/migration hoặc dependencies.

## T11 — Bỏ tích hoàn thành trước khi gửi QC, 2026-11-15

Lỗi người dùng báo: ID đã hoàn thành nhưng chờ batch không bỏ tích được. Nguyên nhân UI khóa khi complete và chỉ xử lý checked=true, trong khi API đã có state=draft. Sửa checkbox chỉ khóa phần đã gửi hết; checked=false gửi state=draft với đúng readyRanges hiện tại, không gửi toàn presence vì có thể lẫn sentRanges. Guard khi không có phần chờ; giữ revision/assignment/transaction và tự gửi theo ngưỡng hiện hữu. Không thêm workflow rút submission.

WHERE: completion column và useTrackActions; cập nhật mô tả checkbox. VERIFY: E2E tick/bỏ tick trước gửi, reload giữ chưa làm, ID vừa có sent vừa có ready chỉ hoàn tác ready, đã gửi toàn ID vẫn khóa; DB integration annotation-progress hiện hữu, lint/typecheck/unit/build. Không đổi API/DB.

T11 hoàn tất: lint/typecheck, 22 unit, build, integration annotation-progress và 2 E2E checkbox desktop/narrow đạt; 2 E2E note/progress hồi quy đạt trong lượt trước. Test checkbox dùng click rồi chờ kết quả server vì component controlled cập nhật bất đồng bộ. Đã xác minh bỏ tích toàn phần chờ, refresh, mixed sent/ready và khóa sau gửi hết. Không sửa service/DB/migration.
