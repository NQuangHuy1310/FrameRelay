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

## Chưa chốt — chặn phần nghiệp vụ liên quan

1. Chi tiết membership và tài khoản: cách tạo tài khoản/đăng ký, thêm thành viên bằng cách nào, có kiêm role không; đổi người và assignment khi thành viên rời nhóm/thay role. Quyền thêm thành viên/tạo Job/gán cặp ban đầu của người tạo đã chốt, không cần hỏi lại.
2. Frame/Track: frame end/giới hạn Job, cách khai báo Track xuất hiện ngắt quãng, chuẩn hóa ranges chồng nhau trong cùng request. Range đóng và chính sách không gửi trùng phần chờ QC đã chốt.
3. Log: người tạo nhóm, cặp Annotator–QC và thành viên khác được xem đến đâu; cần trước/sau từng thay đổi mã lỗi/trạng thái hay chỉ các mốc gửi/feedback? Giữ nguyên yêu cầu bảo toàn lỗi cũ khi đánh dấu đã sửa.
4. Quy mô Track/frame/người dùng đồng thời, máy đích để đo prototype; nguồn danh mục lỗi ban đầu và dữ liệu thử nghiệm.

Không tự mặc định các câu trả lời này trong schema/service. M07 đã chốt luồng cốt lõi nhưng chưa hoàn tất toàn bộ contract; prototype độc lập và scaffold không phụ thuộc vẫn có thể tiếp tục. Lời nhắc đã hoãn, không phải câu hỏi đang mở của MVP.

## Tài khoản, membership và dữ liệu Job — đã chốt 2026-11-09

Người dùng xác nhận các phương án sau trong phiên triển khai M09 trở đi; thay các câu hỏi mở tương ứng phía trên:

- Tự đăng ký email/password trên máy local. Người tạo nhóm thêm tài khoản đã tồn tại bằng email; không dùng email invite hoặc dịch vụ gửi thư.
- Thành viên có thể kiêm Annotator và QC; hai người trong cùng Job phải khác nhau. MVP chưa cho rời nhóm, đổi role hoặc đổi cặp khi đã có Job liên quan.
- Job có frame đầu/cuối bắt buộc, đầu mặc định 0. Track có nhiều range rời nhau; chuẩn hóa bằng gộp range trùng hoặc liền nhau.
- Activity lưu người, thời điểm, hành động và trước/sau mã lỗi/trạng thái. Người tạo nhóm xem mọi Job; Annotator/QC chỉ xem Job được gán và log của Job đó.
- Seed danh mục lỗi tham khảo trong yêu cầu MVP làm dữ liệu khởi đầu, không hard-code logic theo mã.

Quy mô tải realtime/máy đích vẫn cần được xác định trước phép đo M13; không coi kết quả prototype Matrix là số đo SSE.
