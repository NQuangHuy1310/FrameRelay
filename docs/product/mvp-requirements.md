# FrameRelay — Annotation &amp; QC Collaboration

> **Trạng thái tài liệu:** Product Brief / MVP Requirements (v0.2 — cập nhật một phần 2026-11-09)
> **Ngày tổng hợp:** 08/11/2026  
> **Tên đề xuất:** FrameRelay — *Frame* là đơn vị dữ liệu cần theo dõi; *Relay* nhấn mạnh việc chuyển thông tin tiến độ và phản hồi giữa Annotator và QC. Đây là tên làm việc, chưa kiểm tra trùng tên/thương hiệu.

## 1. Tổng quan sản phẩm

**FrameRelay** là ứng dụng web độc lập dùng để **theo dõi tiến độ Annotation, phối hợp công việc giữa Annotator và QA/QC, ghi nhận lỗi theo Track ID × Frame và gửi thông báo realtime**.

Ứng dụng **không thực hiện Annotation**. Việc gán nhãn và sửa nhãn vẫn diễn ra tại công cụ bên ngoài (ví dụ CVAT). FrameRelay tập trung vào việc giúp hai bên biết **phần nào đã làm, phần nào có thể QC, phần nào đã được QC và phần nào đang có lỗi/cần sửa**.

### Vấn đề hiện tại

- Quy trình tuần tự: Annotator thường phải làm xong một phần lớn/toàn bộ công việc rồi QC mới bắt đầu.
- Trong thời gian đó, Annotator hoặc QC có thể phải chờ nhau, gây lãng phí thời gian.
- Việc trao đổi trạng thái bằng tay và ghi lỗi trong Excel khó theo dõi khi nhiều người cùng làm.

### Mục tiêu chính

1. Cho phép **Annotation và QC làm việc song song**, không cần chờ hoàn thành toàn bộ video/task.
2. Gửi **thông báo realtime hai chiều** khi có phần công việc sẵn sàng kiểm tra hoặc khi QC đã phản hồi.
3. Quản lý **QC Matrix trực tiếp trong app**, thay thế thao tác ghi lỗi trên Excel.
4. Xây dựng dữ liệu có cấu trúc để **có thể bổ sung thống kê sau**, dashboard tổng quan minh họa được bổ sung theo yêu cầu ngày 2026-11-09; KPI nâng cao vẫn hoãn.

## 2. Phạm vi đã chốt


| Chủ đề                     | Quyết định                                                                     |
| -------------------------- | ------------------------------------------------------------------------------ |
| Loại sản phẩm              | App riêng để phối hợp Annotation–QC                                            |
| Công cụ Annotation         | Sử dụng bên ngoài app, không tích hợp ở MVP                                    |
| Nhập tiến độ               | Annotator khai báo thủ công Track ID/Object và khoảng frame đã thực hiện       |
| Thời điểm gửi QC           | Chủ động Submit bất cứ lúc nào                                                 |
| Ngưỡng cấu hình            | Hoãn sau MVP; Annotator chủ động gửi |
| Quyền người tạo nhóm       | Thêm thành viên, tạo Task, tạo Job trong Task và gán cặp Annotator–QC |
| Người nhận QC              | Mỗi Job có **một Annotator và một QC** được gán; các lượt gửi tới QC của Job |
| Ghi lỗi QC                 | Theo **Track ID × Frame**, có thể chọn nhiều mã lỗi trên cùng một ô            |
| Sửa lỗi                    | Annotator sửa, gửi kiểm tra lại; QC kiểm tra lại và phải có log |
| Thông báo                  | Realtime khi Annotator gửi công việc hoặc QC gửi phản hồi                      |
| Nhóm                       | Quyền theo nhóm: người tạo nhóm, Annotator, QC; membership được owner quản lý bằng bộ chọn tài khoản, mỗi người một vai trò Annotator hoặc QC |
| Quản lý version Annotation | **Không thuộc phạm vi MVP**                                                    |
| Thống kê                   | Tổng quan minh họa bằng Recharts; KPI nâng cao để giai đoạn sau                                                               |


## 3. Người dùng và quyền hạn

### Annotator

- Khai báo Track ID/Object và khoảng frame đã hoàn thành.
- Tạo từng lượt gửi (submission) tới QC được gán cho Job.
- Theo dõi những phần đã gửi, đang chờ QC và đã được phản hồi.
- Xem lỗi được ghi trong Matrix; chỉnh sửa Annotation tại công cụ bên ngoài.
- Cập nhật phần đã sửa và gửi QC kiểm tra lại; không tự xác nhận kết quả cuối cùng thay QC.

### QA/QC

- Nhận thông báo về phần công việc được giao.
- Mở phần cần kiểm tra và ghi lỗi trực tiếp trong QC Matrix.
- Đánh dấu kết quả kiểm tra, gửi phản hồi cho Annotator và kiểm tra lại sau khi Annotator sửa.

### Thành viên nhóm

- Đăng nhập với quyền nền ngang nhau; quyền nghiệp vụ gắn với từng nhóm.
- Nhóm có nhiều Task, mỗi Task có nhiều Job. Mỗi Job có một cặp Annotator–QC khác nhau; mỗi thành viên chỉ có một vai trò Annotator hoặc QC. Owner có thể chưa nhận vai trò nghiệp vụ.
- Người tạo nhóm được thêm thành viên, tạo Task, tạo Job trong Task và gán cặp Annotator–QC. Tài khoản tự đăng ký local; owner chọn nhiều tài khoản đã có theo vai trò bằng tên/email. Chưa cho rời nhóm/đổi role/đổi cặp khi đã có Job liên quan; không thêm global admin.

## 4. Khái niệm nghiệp vụ

- **Group:** Không gian cộng tác của một nhóm người.
- **Task:** Công việc trong Group, chứa nhiều Job; khác với lượt gửi QC (Submission).
- **Job:** Đơn vị công việc trong Task, có một Annotator và một QC/reviewer được gán, chứa các Track và frame cần theo dõi.
- **Project:** Khái niệm trong bản yêu cầu cũ; chưa triển khai tầng này trong phạm vi Job hiện tại.
- **Track ID / Object:** Đối tượng trong Job có thể có nhiều ranges rời nhau, bắt đầu sau frame 0. Gộp ranges trùng/liền nhau, không lấp khoảng trống hoặc suy ra tồn tại trên toàn Job. Form tạo Job nhập số lượng object và số lượng frames (số nguyên dương), dùng placeholder và Select cho phân công. Số lượng frames xác định bounds 0…N−1; số lượng object được lưu riêng, không tự tạo Track/ranges.
- **Frame range:** Khoảng đóng hai đầu; `20–40` gồm cả 20 và 40, tổng 21 frame. Đầu range mặc định 0 và nhập lại được.
- **Submission:** Một lượt gửi tập Track ID + frame ranges trong Job tới QC được gán, kể cả lượt gửi lại sau sửa; **không phải phiên bản Annotation**.
- **QC Matrix cell:** Ô giao nhau giữa Track ID và Frame, nơi lưu mã lỗi hoặc trạng thái kiểm tra/sửa lỗi.
- **Notification:** Thông báo về thao tác và chuyển trạng thái liên quan đến người nhận.

## 5. Workflow chính

### Luồng quản lý — Group → Task → Job

1. Tạo Group, chọn thành viên ban đầu nếu cần.
2. Tại trang nhóm, tạo Task hoặc chọn Task đã có.
3. Tạo Job trong Task đã chọn, nhập số lượng object, số lượng frames và gán Annotator/QC.
4. Quản lý thành viên ở trang riêng; trang nhóm chỉ tập trung Task, Job và phân công.


### Luồng A — Annotator gửi phần đã hoàn thành

1. Annotator thực hiện gán nhãn bằng công cụ bên ngoài.
2. Trong FrameRelay, chọn Group → Task → Job được gán.
3. Khai báo một hoặc nhiều `Track ID` cùng khoảng frame đã làm xong; đầu range mặc định 0 và có thể nhập lại.
4. Kiểm tra người nhận là QC đã được gán cho Job.
5. Nhấn **Send to QC** chủ động; server từ chối phần Track/frame trùng với phần đang chờ QC, vẫn cho phép gửi riêng phần mới.
6. QC của Job nhận thông báo **realtime** kèm danh sách phần cần kiểm tra.
7. Annotator **tiếp tục làm các Object/frame khác** ngay lập tức.

### Luồng B — QC kiểm tra và phản hồi

1. QC mở thông báo hoặc hàng đợi công việc được gửi đến mình.
2. Mở QC Matrix và kiểm tra phần được Annotator khai báo.
3. Tại ô `Track ID × Frame`, chọn một hoặc nhiều mã lỗi nếu có lỗi.
4. Cập nhật trạng thái kiểm tra phù hợp.
5. Nhấn **Send feedback** để báo Annotator.
6. Annotator nhận thông báo realtime, mở Matrix để xác định ô cần chỉnh sửa.

### Luồng C — Annotator xử lý lỗi

1. Annotator xem những ô đang có lỗi.
2. Sửa Annotation ở công cụ bên ngoài.
3. Quay lại FrameRelay và cập nhật trạng thái những ô đã sửa.
4. Gửi phần đã sửa cho QC của Job kiểm tra lại.
5. QC kiểm tra lại, xác nhận kết quả hoặc tiếp tục phản hồi nếu còn lỗi.
6. Ghi log các bước gửi, kiểm tra, phản hồi, sửa và kiểm tra lại; không coi Annotator đánh dấu đã sửa là QC đã xác nhận đạt.

### Ví dụ

- Group A có Job X, Frames 0–999 trong ví dụ; Job được gán Annotator A và QC B.
- Annotator hoàn thành Track ID `5` ở Frames `20–40` và Track ID `7` ở Frames `30–50`.
- Annotator gửi lượt công việc tới QC B của Job.
- QC B kiểm tra ngay Track 5 và 7, đồng thời Annotator làm tiếp Track 8.
- QC B đánh dấu Track 5 / Frame 25 có lỗi `P`, Frame 26 có `ZT`, rồi gửi feedback.
- Annotator nhận thông báo, sửa đúng những vị trí có lỗi, cập nhật trạng thái và gửi kiểm tra lại. QC B kiểm tra lại; các bước có log.

## 6. QC Matrix — Giao diện lõi

### Cấu trúc

Thiết kế tham chiếu **sheet Matrix** trong file Excel mẫu:

- **Hàng:** Track ID (có thể có cột Class và tổng số issue).
- **Cột:** Frame index (`0`, `1`, `2`, …).
- **Ô:** Mã lỗi/trạng thái QC của Track ID tại Frame tương ứng.
- **Thao tác:** Click vào ô để mở bộ chọn mã lỗi (**multi-select**) và cập nhật trạng thái.
- Có bảng **Legend** giải thích mã lỗi; phạm vi cấu hình danh mục trong tương lai chưa chốt.

Ví dụ minh họa:


| Track ID | Frame 20 | Frame 21 | Frame 22 | Frame 23 |
| -------- | -------- | -------- | -------- | -------- |
| 5        | `Z`      | `ZT`     | —        | `P`      |
| 7        | —        | `T`      | `P`      | —        |
| 8        | `F`      | —        | —        | `TP`     |


**Lưu ý quan trọng:** Trong Excel tham khảo, ô trống chỉ có nghĩa **không có issue được ghi**, **không đồng nghĩa** với "đã QC và không lỗi". App nên có trạng thái QC riêng, để phân biệt *chưa kiểm tra* với *đã kiểm tra, không có lỗi*.

### Danh mục mã lỗi tham khảo từ Excel


| Mã  | Ý nghĩa                                        |
| --- | ---------------------------------------------- |
| `S` | Không đồng bộ kích thước                       |
| `K` | Kích thước ngoài ngưỡng                        |
| `Z` | Độ cao ngoài ngưỡng / box bị bay, bị âm đường  |
| `H` | Sai hướng                                      |
| `J` | Nhảy ID                                        |
| `T` | Sai kích thước                                 |
| `D` | Khoảng cách quá xa                             |
| `F` | Thừa box                                       |
| `M` | Missing (frame bị thiếu)                       |
| `P` | Sai vị trí (box lệch khỏi/cắt vào lidar point) |
| `A` | Sai Attribute                                  |


> Các mã là **dữ liệu tham khảo**, không nên hard-code logic app theo riêng bộ mã này.

### Trạng thái ô và workflow — đã chốt 2026-11-09

Cần quản lý riêng **trạng thái kiểm tra** và **danh sách mã lỗi**, tránh nhập nhằng:

- `Not reviewed`: Chưa QC.
- `Reviewed — no issue`: Đã QC và không phát hiện lỗi.
- `Has issue`: QC đã ghi một hoặc nhiều mã lỗi.
- `Fixed` (tên kỹ thuật đề xuất): Annotator báo đã sửa, còn cần QC kiểm tra lại; phải phân biệt với kết quả QC xác nhận đạt. Chỉ QC được gán xác nhận kết quả qua lượt kiểm tra lại.

**Quy tắc đã chốt:** Không xóa ngay mã lỗi cũ chỉ để biểu thị "đã sửa"; nên giữ mã lỗi và đổi `resolution status` để sau này có thể thống kê lỗi từng xuất hiện. Chưa cần versioning phức tạp.

QC được gán chỉ sửa kết quả khi lượt đang chờ QC. Chỉ gửi feedback sau khi mọi ô thuộc lượt gửi được kiểm tra: không lỗi → chấp nhận; có lỗi → yêu cầu sửa. Sau feedback khóa kết quả QC của lượt, Annotator vẫn cập nhật trạng thái đã sửa; gửi lại tạo lượt mới liên kết lượt trước, được gửi một phần đã sửa. Lỗi chưa sửa tiếp tục cần xử lý. Owner chỉ xem nếu không thuộc cặp được gán.

Thao tác đánh dấu vùng không lỗi phải chủ động, hiển thị phạm vi rõ ràng và không âm thầm xóa mã lỗi. Không yêu cầu tính năng chọn vùng AG Grid Enterprise.

## 7. Quy tắc nghiệp vụ MVP

1. Một lần gửi có thể bao gồm **nhiều Track ID** và **nhiều khoảng frame**.
2. Người gửi **chủ động Submit**; không có lời nhắc theo ngưỡng trong MVP.
3. Mỗi Job được người tạo nhóm gán **một Annotator và một QC**; các lượt gửi đi theo cặp này. MVP giữ nguyên cặp sau khi đã có Job liên quan.
4. Hai bên có thể làm song song: QC kiểm tra phần đã nhận trong lúc Annotator làm phần khác.
5. Một ô Matrix cho phép **nhiều mã lỗi cùng lúc**, ví dụ `ZT`, `DF`, `ZTP`.
6. Khi sửa lỗi, người dùng có thể cập nhật trạng thái **từng Track ID × Frame**.
7. Không quản lý phiên bản nội dung Annotation. **Bắt buộc có activity log** cho vòng gửi/QC/feedback/sửa/kiểm tra lại; lưu người/thời điểm/hành động và trước–sau mã lỗi/trạng thái; owner xem mọi Job, cặp chỉ xem Job được gán.
8. Thông báo realtime chỉ phát sinh theo hành động gửi/phản hồi (không mặc định spam theo từng lần sửa ô).
9. Không coi ô trống là đã QC xong.
10. Không gửi lại cùng Track/frame khi còn chờ QC hoặc kiểm tra lại; phần mới vẫn gửi được. Sau feedback, được gửi lại phần đã sửa. Không tự cắt phần overlap trong request; báo validation để người dùng sửa phạm vi.

## 8. Gửi chủ động; hoãn cấu hình nhắc

Người dùng xác nhận ngày 2026-11-09: MVP chỉ cần nút gửi chủ động. Hoãn lời nhắc theo ngưỡng Object/frame và cấu hình Group defaults/Project hoặc Job override. Không tạo UI/schema lời nhắc để phục vụ phạm vi hiện tại; OR/AND và cách đếm frame cho lời nhắc sẽ được bàn khi có nhu cầu sau MVP.

## Bổ sung tổng quan — 2026-11-09

Người dùng duyệt UI dashboard với dữ liệu minh họa có nhãn rõ: số người, Job, Task, Group; bộ lọc Group, biểu đồ Job theo Group, phân bố trạng thái Task và bảng đối chiếu. **Task là lượt gửi QC (Submission), kể cả lượt gửi lại sau sửa**. Không thêm tầng Task riêng. Phạm vi này chưa bao gồm backend thống kê hoặc KPI năng suất; xem [quyết định](../decisions.md#dashboard-tổng-quan-minh-họa--đã-chốt-2026-11-09).

## 9. Các màn hình chính đề xuất cho MVP

1. **Groups &amp; Jobs:** Tạo/đổi nhóm, vào Job; quản lý thành viên và cấu hình theo quyền được chốt.
2. **Job Workspace:** Cặp Annotator–QC, Track và các lượt gửi/chờ QC/chờ sửa/chờ kiểm tra lại; có lịch sử hoạt động, chưa cần biểu đồ thống kê.
3. **Submit to QC:** Nhập Track ID, frame range; gửi tới QC được gán cho Job.
4. **My Inbox:** Hàng đợi các phần được gửi đến mình, lọc theo trạng thái.
5. **QC Matrix:** Bảng Track ID × Frame, chọn ô, multi-select mã lỗi, cập nhật trạng thái.
6. **Notifications:** Danh sách thông báo, truy cập nhanh công việc liên quan.

## 10. Cấu trúc dữ liệu tối thiểu (định hướng, chưa phải DB schema)


| Đối tượng         | Dữ liệu chính                                                                |
| ----------------- | ---------------------------------------------------------------------------- |
| `Group`           | ID, tên, người tạo nhóm |
| `Membership`      | User, Group, role(s)                                                         |
| `Job`             | ID, Group, tên, Annotator, QC, thông tin frame nếu có |

| `Track`           | Job, Track ID, Class và phạm vi xuất hiện nếu dùng |
| `Submission`      | Người gửi, QC nhận, thời điểm gửi, trạng thái                                |
| `SubmissionRange` | Submission, Track ID, frame bắt đầu/kết thúc                                 |
| `QCCell`          | Job, submission, Track ID, frame, revision, trạng thái QC, danh sách mã lỗi, trạng thái xử lý |
| `Notification`    | Người nhận, loại thông báo, liên kết đến công việc, trạng thái đã đọc        |
| `Activity`        | Người thao tác, hành động, đối tượng, thời điểm (tối thiểu)                  |


> Đây là mô hình khái niệm để thiết kế sau, **chưa yêu cầu phải tạo từng table** tương ứng.

## 11. Tiêu chí hoàn thành MVP (Acceptance Criteria)

- Một nhóm có nhiều Job; mỗi Job có một Annotator và một QC được gán.
- Annotator khai báo Track ID + frame ranges bằng tay.
- Annotator Submit bất cứ lúc nào tới QC của Job.
- QC nhận thông báo realtime và mở đúng phần được gửi.
- QC click một ô Track ID × Frame, chọn/bỏ nhiều mã lỗi và lưu được.
- App phân biệt được **chưa QC** và **đã QC, không có lỗi**.
- QC gửi phản hồi và Annotator nhận thông báo realtime.
- Annotator cập nhật phần đã sửa theo từng ô và gửi kiểm tra lại; QC kiểm tra lại, toàn bộ vòng xử lý có log.
- Làm mới trang không làm mất trạng thái đã lưu.
- Có log theo dõi các lượt gửi, kiểm tra, feedback, sửa và kiểm tra lại; phần Track/frame đang chờ QC không được gửi trùng.

## 12. Không nằm trong MVP

- Công cụ vẽ box, gán nhãn, chỉnh sửa Annotation trực tiếp.
- Đồng bộ CVAT hoặc công cụ Annotation khác.
- Quản lý phiên bản Annotation.
- Dashboard thống kê năng suất, tỷ lệ lỗi hoặc KPI nâng cao.
- Tự động phân công QC, workflow duyệt nhiều tầng.
- Lời nhắc theo ngưỡng Object/frame và cấu hình defaults/override liên quan (đã thống nhất hoãn 2026-11-09).
- Import/export Excel hai chiều (có thể cân nhắc sau; file Excel hiện tại chỉ là mẫu tham khảo).

## Mục tiêu realtime đã chốt

10 người dùng × 2 tab trên máy local; ít nhất 95% thông báo hiển thị trong 2 giây kể từ transaction commit. Offline/restart tải bù, không mất hoặc hiển thị trùng; đúng quyền, cleanup kết nối và bộ đệm hữu hạn. Ghi cấu hình máy, số lượng/tần suất thông báo và điều kiện đo. Đây là mục tiêu nghiệm thu M13, chưa phải kết quả triển khai.

## 13. Theo dõi quyết định

Danh sách cần chốt được quản lý tại [decision log — các quyết định còn mở](../decisions.md#chưa-chốt--chặn-phần-nghiệp-vụ-liên-quan). Khi có câu trả lời, cập nhật decision log và các yêu cầu liên quan trong tài liệu này; không tự mặc định quyền hoặc quy ước range khi triển khai.

## 14. Hướng triển khai tiếp theo

Thứ tự triển khai và trạng thái từng mốc được quản lý tại [lộ trình](../ROADMAP.md). Lựa chọn công nghệ nằm trong [stack](../engineering/technology-stack.md); hiện trạng đã triển khai nằm trong [kiến trúc](../ARCHITECTURE.md).

---

**Nguyên tắc sản phẩm:** FrameRelay phải giúp hai bên biết **“phần nào đã làm, phần nào có thể QC, phần nào đang có lỗi, phần nào đã sửa”** với ít thao tác nhất — **không biến thành một công cụ Annotation thứ hai**.


## Bổ sung hoàn thành ID và ngưỡng gửi — đã xác nhận 2026-11-09

Theo yêu cầu bổ sung, Annotator được gán đánh dấu Done toàn bộ một ID; các ID đã Done chưa gửi được gom theo ngưỡng riêng từng Job. Owner cấu hình số ID, mặc định 1; Annotator có nút gửi sớm khi còn ít hơn ngưỡng. QC chỉ được ghi lỗi trên ID đã hoàn thành và gửi tới mình. Người không thuộc cặp chỉ xem theo quyền Job, không thao tác kết quả.

Annotator báo đã sửa từng frame có lỗi, giữ mã lỗi QC cũ; QC xác nhận lại. Done, thay đổi kết quả, báo sửa/xác nhận và thay ngưỡng có log người/thời gian/trước–sau. Bổ sung này mở lại ngưỡng theo số ID; ngưỡng frame, OR/AND, kế thừa cấu hình và công cụ chỉnh Annotation vẫn ngoài phạm vi. Trạng thái chưa QC, không lỗi, còn lỗi, đã sửa chờ QC và QC xác nhận phải phân biệt rõ và giữ sau refresh.


### Điều chỉnh bảng Job — 2026-11-09

Theo yêu cầu mới: bỏ cột Class trên Job, ID hiển thị từ 1 đến số lượng object; cuối mỗi hàng là checkbox Hoàn thành cho Annotator và trạng thái chờ gửi/đã gửi QC. Bỏ bộ chọn ID và checkbox hoàn thành dưới bảng. Giữ gửi theo ngưỡng và nút gửi sớm cuối bảng. ID mới mặc định áp dụng toàn bộ frame Job, ID đã có ranges/kết quả được giữ lại; Job legacy không khai báo objectCount vẫn dùng Track thật.


## M42 — Mẫu Công việc của tôi đang chờ duyệt

Yêu cầu thực hiện M42 ngày 2026-11-10 đã bắt đầu bằng mẫu T1. Contract đề xuất gom theo Job, giữ lịch sử lượt gửi, xét assignment theo từng nhóm và tách open/fixed/verified được mô tả tại [kế hoạch M42](../plans/m42-work-queue-browser-notifications.md#t1--bản-mẫu-để-duyệt-2026-11-10). Đây chưa thay yêu cầu nghiệp vụ đã chốt hoặc Inbox sản phẩm; cần người dùng xem mẫu trước bước nối dữ liệu thật.


## M42 — Tiếp tục thực hiện, 2026-11-11

Yêu cầu tiếp tục sau mẫu cho phép nối dữ liệu thật theo contract hàng đợi theo Job và Đợt A. `/inbox` là Công việc của tôi; count Job cần hành động độc lập notification chưa đọc. QC/sửa xét phạm vi pending được phép ghi và trạng thái ô, không tự đóng submission. Thông báo desktop opt-in khi còn tab, gom cùng Job 3 giây và không nhắc replay cũ quá 5 phút. Web Push Đợt B và feedback hai chiều thật vẫn chưa thuộc phần đã triển khai.
