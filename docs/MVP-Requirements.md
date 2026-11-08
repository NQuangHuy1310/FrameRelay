# FrameRelay — Annotation &amp; QC Collaboration

> **Trạng thái tài liệu:** Product Brief / MVP Requirements (v0.1)  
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
4. Xây dựng dữ liệu có cấu trúc để **có thể bổ sung thống kê sau**, nhưng chưa làm dashboard thống kê ở MVP.

## 2. Phạm vi đã chốt


| Chủ đề                     | Quyết định                                                                     |
| -------------------------- | ------------------------------------------------------------------------------ |
| Loại sản phẩm              | App riêng để phối hợp Annotation–QC                                            |
| Công cụ Annotation         | Sử dụng bên ngoài app, không tích hợp ở MVP                                    |
| Nhập tiến độ               | Annotator khai báo thủ công Track ID/Object và khoảng frame đã thực hiện       |
| Thời điểm gửi QC           | Chủ động Submit bất cứ lúc nào                                                 |
| Ngưỡng cấu hình            | Chỉ nhắc nên gửi (ví dụ sau 5 Objects hoặc 20 frames), **không bắt buộc**      |
| Cấp cấu hình               | Nhóm có mặc định; project có thể ghi đè                                        |
| Người nhận QC              | Annotator chọn **một QC** khi gửi                                              |
| Ghi lỗi QC                 | Theo **Track ID × Frame**, có thể chọn nhiều mã lỗi trên cùng một ô            |
| Sửa lỗi                    | Khi sửa xong, người dùng cập nhật lại trạng thái tương ứng trong Matrix        |
| Thông báo                  | Realtime khi Annotator gửi công việc hoặc QC gửi phản hồi                      |
| Nhóm                       | Thành viên tạo/join nhóm, tự tổ chức và lựa chọn role; không cố định PM/Leader |
| Quản lý version Annotation | **Không thuộc phạm vi MVP**                                                    |
| Thống kê                   | Để giai đoạn sau                                                               |


## 3. Người dùng và quyền hạn

### Annotator

- Khai báo Track ID/Object và khoảng frame đã hoàn thành.
- Tạo lần gửi (submission) cho một QC cụ thể.
- Theo dõi những phần đã gửi, đang chờ QC và đã được phản hồi.
- Xem lỗi được ghi trong Matrix; chỉnh sửa Annotation tại công cụ bên ngoài.
- Cập nhật trạng thái ô sau khi đã xử lý lỗi (quy tắc quyền ghi cụ thể cần chốt khi triển khai).

### QA/QC

- Nhận thông báo về phần công việc được giao.
- Mở phần cần kiểm tra và ghi lỗi trực tiếp trong QC Matrix.
- Đánh dấu kết quả kiểm tra và gửi phản hồi cho Annotator.

### Thành viên nhóm

- Tạo hoặc tham gia nhóm, cùng làm việc theo project.
- Role **linh hoạt**, không ép nhóm phải có PM/Leader.
- Quyền quản lý thành viên/cấu hình nhóm chi tiết chưa được chốt; không tự giả định một mô hình phân quyền phức tạp.

## 4. Khái niệm nghiệp vụ

- **Group:** Không gian cộng tác của một nhóm người.
- **Project:** Nhóm công việc có cấu hình và danh sách đối tượng cần theo dõi riêng.
- **Task/Job/Video:** Đơn vị chứa tập frame và các Track ID; tên gọi/cấp phân rã chính xác sẽ chốt khi thiết kế màn hình.
- **Track ID / Object:** Đối tượng được Annotation, xuất hiện ở một hoặc nhiều frame.
- **Frame range:** Khoảng frame đã thực hiện hoặc cần QC, ví dụ `20–40` (bao gồm 20 và 40 nếu chọn quy ước khoảng đóng).
- **Submission:** Thao tác **thông báo/gửi một tập Track ID + frame ranges** đến một QC được chọn; **không phải phiên bản Annotation**.
- **QC Matrix cell:** Ô giao nhau giữa Track ID và Frame, nơi lưu mã lỗi hoặc trạng thái kiểm tra/sửa lỗi.
- **Notification:** Thông báo về thao tác và chuyển trạng thái liên quan đến người nhận.

## 5. Workflow chính

### Luồng A — Annotator gửi phần đã hoàn thành

1. Annotator thực hiện gán nhãn bằng công cụ bên ngoài.
2. Trong FrameRelay, chọn Project và Task/Job phù hợp.
3. Khai báo một hoặc nhiều `Track ID` cùng khoảng frame đã làm xong.
4. Chọn một thành viên có vai trò QC.
5. Nhấn **Send to QC**; không cần chờ đạt ngưỡng nhắc.
6. QC được chọn nhận thông báo **realtime** kèm danh sách phần cần kiểm tra.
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
4. Việc QC có **bắt buộc kiểm tra lại** hay không chưa được xác nhận; MVP không tự áp thêm quy trình duyệt nhiều cấp.

### Ví dụ

- Project A có Task X, Frames 0–999.
- Annotator hoàn thành Track ID `5` ở Frames `20–40` và Track ID `7` ở Frames `30–50`.
- Annotator chọn QC B và gửi thông báo.
- QC B kiểm tra ngay Track 5 và 7, đồng thời Annotator làm tiếp Track 8.
- QC B đánh dấu Track 5 / Frame 25 có lỗi `P`, Frame 26 có `ZT`, rồi gửi feedback.
- Annotator nhận thông báo, sửa đúng những vị trí có lỗi và cập nhật trạng thái tương ứng.

## 6. QC Matrix — Giao diện lõi

### Cấu trúc

Thiết kế tham chiếu **sheet Matrix** trong file Excel mẫu:

- **Hàng:** Track ID (có thể có cột Class và tổng số issue).
- **Cột:** Frame index (`0`, `1`, `2`, …).
- **Ô:** Mã lỗi/trạng thái QC của Track ID tại Frame tương ứng.
- **Thao tác:** Click vào ô để mở bộ chọn mã lỗi (**multi-select**) và cập nhật trạng thái.
- Có bảng **Legend** giải thích mã lỗi; danh mục này nên có thể cấu hình ở cấp project trong tương lai.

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

### Trạng thái ô đề xuất (chưa chốt chi tiết)

Cần quản lý riêng **trạng thái kiểm tra** và **danh sách mã lỗi**, tránh nhập nhằng:

- `Not reviewed`: Chưa QC.
- `Reviewed — no issue`: Đã QC và không phát hiện lỗi.
- `Has issue`: QC đã ghi một hoặc nhiều mã lỗi.
- `Fixed`: Annotator đã sửa lỗi và cập nhật trạng thái.

**Lựa chọn thiết kế đề xuất:** Không xóa ngay mã lỗi cũ chỉ để biểu thị "đã sửa"; nên giữ mã lỗi và đổi `resolution status` để sau này có thể thống kê lỗi từng xuất hiện. Chưa cần versioning phức tạp.

## 7. Quy tắc nghiệp vụ MVP

1. Một lần gửi có thể bao gồm **nhiều Track ID** và **nhiều khoảng frame**.
2. Người gửi **chủ động Submit**; cấu hình số Object/frame là nhắc việc, không phải điều kiện bắt buộc.
3. Mỗi lần gửi chọn **một QC** nhận việc (phạm vi của một lần gửi, không cố định QC cho toàn project).
4. Hai bên có thể làm song song: QC kiểm tra phần đã nhận trong lúc Annotator làm phần khác.
5. Một ô Matrix cho phép **nhiều mã lỗi cùng lúc**, ví dụ `ZT`, `DF`, `ZTP`.
6. Khi sửa lỗi, người dùng có thể cập nhật trạng thái **từng Track ID × Frame**.
7. Không quản lý phiên bản nội dung Annotation. Nếu cần truy vết thao tác, chỉ lưu **activity log đơn giản** (ai đổi ô nào, lúc nào).
8. Thông báo realtime chỉ phát sinh theo hành động gửi/phản hồi (không mặc định spam theo từng lần sửa ô).
9. Không coi ô trống là đã QC xong.

## 8. Cấu hình

**Group defaults** (được kế thừa xuống project, project có thể ghi đè):

- Ngưỡng gợi ý gửi QC theo số Objects.
- Ngưỡng gợi ý gửi QC theo số Frames.
- Cơ chế bật/tắt lời nhắc.

**Chưa chốt:** Khi đồng thời cấu hình Object và Frame, điều kiện nhắc là `OR` hay `AND`; cách tính số frame khi các Object có frame chồng lặp.

## 9. Các màn hình chính đề xuất cho MVP

1. **Groups &amp; Projects:** Tạo/đổi nhóm, vào project, quản lý thành viên và cấu hình nhắc.
2. **Project Workspace:** Danh sách Task/Job và tổng quan phần đã gửi/chờ QC/chờ sửa (chưa cần biểu đồ thống kê).
3. **Submit to QC:** Nhập Track ID, frame range, chọn QC và gửi thông báo.
4. **My Inbox:** Hàng đợi các phần được gửi đến mình, lọc theo trạng thái.
5. **QC Matrix:** Bảng Track ID × Frame, chọn ô, multi-select mã lỗi, cập nhật trạng thái.
6. **Notifications:** Danh sách thông báo, truy cập nhanh công việc liên quan.

## 10. Cấu trúc dữ liệu tối thiểu (định hướng, chưa phải DB schema)


| Đối tượng         | Dữ liệu chính                                                                |
| ----------------- | ---------------------------------------------------------------------------- |
| `Group`           | ID, tên, cấu hình nhắc mặc định                                              |
| `Membership`      | User, Group, role(s)                                                         |
| `Project`         | ID, Group, tên, cấu hình ghi đè                                              |
| `WorkItem`        | ID, Project, tên Task/Job/Video, thông tin số frame (nếu có)                 |
| `Track`           | WorkItem, Track ID, Class (nếu dùng)                                         |
| `Submission`      | Người gửi, QC nhận, thời điểm gửi, trạng thái                                |
| `SubmissionRange` | Submission, Track ID, frame bắt đầu/kết thúc                                 |
| `QCCell`          | WorkItem, Track ID, frame, trạng thái QC, danh sách mã lỗi, trạng thái xử lý |
| `Notification`    | Người nhận, loại thông báo, liên kết đến công việc, trạng thái đã đọc        |
| `Activity`        | Người thao tác, hành động, đối tượng, thời điểm (tối thiểu)                  |


> Đây là mô hình khái niệm để thiết kế sau, **chưa yêu cầu phải tạo từng table** tương ứng.

## 11. Tiêu chí hoàn thành MVP (Acceptance Criteria)

- Một nhóm có thể tạo project và có ít nhất một Annotator, một QC.
- Annotator khai báo Track ID + frame ranges bằng tay.
- Annotator chọn QC rồi Submit bất cứ lúc nào.
- QC nhận thông báo realtime và mở đúng phần được gửi.
- QC click một ô Track ID × Frame, chọn/bỏ nhiều mã lỗi và lưu được.
- App phân biệt được **chưa QC** và **đã QC, không có lỗi**.
- QC gửi phản hồi và Annotator nhận thông báo realtime.
- Annotator cập nhật được trạng thái phần đã sửa theo từng ô.
- Làm mới trang không làm mất trạng thái đã lưu.
- Group có cấu hình nhắc mặc định và project có thể ghi đè.

## 12. Không nằm trong MVP

- Công cụ vẽ box, gán nhãn, chỉnh sửa Annotation trực tiếp.
- Đồng bộ CVAT hoặc công cụ Annotation khác.
- Quản lý phiên bản Annotation.
- Dashboard thống kê năng suất, tỷ lệ lỗi hoặc KPI nâng cao.
- Tự động phân công QC, workflow duyệt nhiều tầng.
- Import/export Excel hai chiều (có thể cân nhắc sau; file Excel hiện tại chỉ là mẫu tham khảo).

## 13. Các quyết định còn mở (không chặn bắt đầu thiết kế UI)

1. Đơn vị hiển thị chính dưới project là **Task**, **Job** hay **Video**; cần thống nhất cách đặt tên với dữ liệu thực tế.
2. **Ai được sửa trạng thái/mã lỗi của ô**: QC riêng, Annotator riêng hay cùng chỉnh sửa có phân quyền?
3. Sau khi Annotator đánh dấu đã sửa, **QC có cần xác nhận lại** không?
4. Khi một Track ID/frame được gửi QC nhiều lần, **lần gửi nào đang là công việc cần xử lý** để tránh trùng hàng đợi?
5. Khi một người rời nhóm hoặc đổi role, các thông báo/công việc đang được giao xử lý thế nào?
6. Quy ước frame range (ví dụ `20–40` bao gồm cả hai đầu) và cách xử lý nhiều khoảng frame không liên tục.

## 14. Hướng triển khai tiếp theo

**Ưu tiên thiết kế trải nghiệm trước, chọn stack sau:**

1. Vẽ **User Flow** cho Annotator và QC.
2. Thiết kế wireframe **Submit to QC**, **My Inbox**, **QC Matrix**.
3. Chốt trạng thái và quyền chỉnh sửa từng ô.
4. Thiết kế schema/API tối thiểu, triển khai luồng realtime.
5. Chạy thử MVP với một nhóm thực tế, sau đó mới cân nhắc thống kê.

---

**Nguyên tắc sản phẩm:** FrameRelay phải giúp hai bên biết **“phần nào đã làm, phần nào có thể QC, phần nào đang có lỗi, phần nào đã sửa”** với ít thao tác nhất — **không biến thành một công cụ Annotation thứ hai**.