# M07 — Chốt contract nghiệp vụ MVP

Trạng thái: Phase 2; đang làm rõ nghiệp vụ, chưa hoàn tất. Ngày lập: 2026-11-09.

## Mục tiêu và phụ thuộc

Foundation M01–M06 đã hoàn tất. M08 có thể khảo sát kỹ thuật bằng dữ liệu giả lập trong lúc chờ quyết định; schema và hành vi phụ thuộc chỉ triển khai sau khi chốt.

Đây là kế hoạch triển khai, chưa phải hành vi hiện có. Tham chiếu [kiến trúc hiện tại](../ARCHITECTURE.md), [yêu cầu MVP](../product/mvp-requirements.md), [decision log](../decisions.md) và [hướng dẫn kiểm thử](../engineering/testing.md).

## Điểm tích hợp

Không đổi runtime. Nguồn quyết định là decision log; yêu cầu sở hữu hành vi sản phẩm. Các feature sau chỉ đưa contract đã được xác nhận vào schema/service.

Các đường dẫn feature/route mới bên dưới là vị trí dự kiến; xác nhận tên và contract trước khi viết code. Không thêm dependency, đổi lockfile hoặc cài skill mới mà chưa có phê duyệt tương ứng.

## T1 — Chốt quyết định với người dùng

**WHAT:** Lập ma trận hành động × role × phạm vi dữ liệu; chốt quyền đổi mã lỗi/trạng thái, Fixed và kiểm tra lại, tạo/join nhóm, quản lý membership, thay role/rời nhóm. Chốt cách có tài khoản local; không tự mở đăng ký hoặc đặt role admin.

**WHERE:** docs/decisions.md; docs/product/mvp-requirements.md.

**VERIFY:** Mỗi lựa chọn có xác nhận của người dùng, ngày, ví dụ được phép/bị từ chối và ảnh hưởng đến assignment còn tồn tại.

## T2 — Chốt dữ liệu và chuyển trạng thái

**WHAT:** Áp dụng tên Job, range đóng hai đầu và đầu nhập mặc định 0; không gửi trùng Track/frame đang chờ QC, được gửi lại sau sửa. Làm rõ giới hạn Job/Track, Track ngắt quãng, chuẩn hóa ranges trong một request và danh mục lỗi ban đầu. Lời nhắc đã hoãn, không cần chốt OR/AND cho MVP.

**WHERE:** docs/decisions.md; docs/product/mvp-requirements.md.

**VERIFY:** Có ví dụ đầu/cuối biên, nhiều Track, overlap, gửi lại và từng bước Send to QC → feedback → báo đã sửa → gửi kiểm tra lại → QC xác nhận hoặc trả lỗi. Mục chưa có câu trả lời giữ trạng thái còn mở.

## T3 — Rà soát khả năng triển khai

**WHAT:** Ghi state transitions, dữ liệu đầu vào, lỗi validation và phạm vi đọc/ghi cho từng hành động trong yêu cầu; đồng bộ các plan bị tác động. Không đóng băng toàn bộ schema trước prototype.

**WHERE:** docs/product/mvp-requirements.md; docs/plans/m08–m14.

**VERIFY:** Đối chiếu đủ acceptance criteria hiện hành, gồm kiểm tra lại và log; lời nhắc đã loại khỏi phạm vi MVP; không có quyền hoặc quy ước range được mặc định ngầm.

## Điều kiện qua mốc

Các câu hỏi chặn từng mốc có câu trả lời rõ ràng; chỉ kiểm chứng tài liệu/liên kết. Không đánh dấu M07 hoàn tất khi còn quyết định trong phạm vi chưa được xác nhận.

Trước nghiệm thu, ghi tại đây file thay đổi, checks đã chạy, kết quả và vấn đề còn lại. Chỉ đánh dấu hoàn tất khi có bằng chứng; không coi việc viết plan là hoàn thành triển khai.


## Tiến độ làm rõ — 2026-11-09

Đã cập nhật yêu cầu và decision log: Group → Job, mỗi Job một cặp Annotator–QC; gửi theo lượt, bắt buộc kiểm tra lại sau sửa và có log; đầu frame mặc định 0 nhưng nhập được. Quyền nền ngang nhau ngoài nhóm. Role người tạo nhóm/Annotator/QC mới là đề xuất, cần ma trận quyền. Còn mở: overlap khi lượt cũ đang QC, chi tiết range, quyền/join/assignment, lời nhắc và phạm vi log. M07 chưa hoàn tất.

## Xác nhận bổ sung — 2026-11-09

Người dùng đồng ý: không gửi trùng phần đang chờ QC, phần mới vẫn gửi được, gửi lại sau sửa được phép; range đóng hai đầu; hoãn lời nhắc; người tạo nhóm thêm thành viên/tạo Job/gán cặp. M07 còn chi tiết membership/đổi người, Track/range ngắt quãng, quyền và mức chi tiết log; xem decision log hiện hành, không dùng danh sách còn mở ở ghi chú trước làm trạng thái mới nhất. Kiểm chứng: liên kết nội bộ và git diff --check; không đổi runtime.
