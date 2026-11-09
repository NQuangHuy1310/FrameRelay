# M37 — Phạm vi xuất hiện của object và hoàn thành ID

Tham chiếu [kiến trúc](../ARCHITECTURE.md), [quyết định](../decisions.md).

## Vấn đề đã xác minh

ID khởi tạo từ objectCount có track_ranges mặc định toàn bộ bounds Job. Hoàn thành từng frame chỉ cập nhật readyRanges/sentRanges; checkbox cuối hàng so coverage trên track_ranges. Vì vậy một ID chỉ hiện ở vài frame vẫn chưa được coi là hoàn thành nếu phạm vi xuất hiện chưa được khai báo đúng. Không thể suy ra frame không có object chỉ từ trạng thái Chưa làm.

## Quyết định cần chốt

Người dùng đã chọn khai báo phạm vi xuất hiện cho ID ngày 2026-11-09. Triển khai phương án bên dưới; không suy ra phạm vi xuất hiện từ các frame đã làm.

## Phương án đề xuất: khai báo phạm vi xuất hiện

- Annotator được gán chỉnh một hoặc nhiều khoảng xuất hiện của ID, dùng track_ranges hiện có; không thêm hàng theo từng frame, không tự chuyển dữ liệu cũ.
- Chỉ thay các frame chưa xử lý. Phạm vi mới phải bao phủ toàn bộ readyRanges và sentRanges; người dùng có thể đưa phần chưa gửi về Chưa làm trước khi thu hẹp. Phần đã gửi QC và kết quả cũ luôn được giữ.
- API mỏng gọi service jobs: validate Zod/revision/bounds/giới hạn 200 ranges, khóa Job cùng thứ tự workflow; kiểm tra quyền và Track cùng Job. Thay phạm vi và activity cùng transaction. Retry cùng payload không tạo log lặp; revision stale khác payload trả 409.
- Dialog trạng thái có đường dẫn rõ sang chỉnh phạm vi. UI khai báo được khoảng rời nhau, hiện tổng frame áp dụng; checkbox toàn ID xét phạm vi thực tế, một phần hiện trạng thái riêng. Ô ngoài phạm vi giữ khóa.
- Activity có action/nhãn/badge riêng cho thay phạm vi; invalidation Job và activity sau mutation. Giữ gửi QC chỉ cho readyRanges và không suy ô trống là đã kiểm tra.

## Kiểm chứng dự kiến

- Unit chuẩn hóa/phạm vi/count hữu hạn: một frame, frame 0, ranges rời nhau, khoảng lớn không mở rộng thành mảng frame.
- DB test riêng: quyền owner/QC/người ngoài, sai Job, revision/retry, giới hạn Job, cấm loại ready/sent, rollback log, nhiều ranges và gửi QC chỉ đúng frame tồn tại.
- E2E desktop/narrow: ID mặc định toàn Job → khai báo 4–8 → hoàn thành 4–8 → checkbox hoàn thành; khoảng khác không gửi/QC; refresh giữ dữ liệu; bảo toàn submission cũ.
- Lint/typecheck/unit/build và E2E source hiện tại; ghi kết quả thực tế sau triển khai.


## Triển khai và kiểm chứng

- Đã thêm PATCH presence, service jobs, mutation hook, dialog/form nhiều khoảng, toolbar action và link từ dialog trạng thái. Dùng track_ranges hiện hữu, không thay migration/schema DB, không sửa dữ liệu local tự động.
- Checkbox dùng coverage thực và số frame áp dụng; history có action riêng và snapshot trước/sau ranges.
- `pnpm lint`, `pnpm typecheck`, `pnpm test`: đạt, 17 unit tests.
- `TEST_DATABASE_URL=… pnpm test:integration`: 15/15 đạt trên DB test riêng. Chạy lại riêng track-presence sau bổ sung owner không được gán/sai Job: 1/1 đạt. Kiểm tra revision/retry/cạnh tranh, chuẩn hóa, cấm loại ready/sent, rollback log và bảo toàn QC/submission.
- Lượt E2E đầu annotation-progress + track-presence: 4/4 desktop/narrow đạt. Đã xem ảnh dialog dark mode ở cả hai viewport.

- Lượt E2E cuối từ source mới, gồm track-presence, annotation-progress và job-role-actions với 2 workers: 6/6 đạt desktop/narrow. Lint cuối đạt.
- Build cuối biên dịch thành công nhưng không hoàn tất TypeScript vì thay đổi Overview ngoài phạm vi: overview-data.test.ts import demoGroups không còn được overview-data.ts export (TS2305, kéo theo TS7006). File Overview thay đổi trong workspace lúc 21:24, sau typecheck đạt của phần M37. Không sửa công việc Overview trong lượt này; không coi build toàn workspace đã đạt.

- Chạy lại unit toàn workspace sau thay đổi Overview: 15 passed/2 failed, cả 2 lỗi ở overview-data.test.ts do demoGroups undefined. Bộ unit mới annotation-progress tiếp tục đạt. Typecheck cuối gặp cùng lỗi export Overview; kết quả 17/17 ở lượt trước không đại diện trạng thái workspace cuối.

## Đã thay thế

Người dùng phản hồi nhập khoảng không phù hợp với object xuất hiện xen kẽ. M39 gỡ UI/API đã thêm ở đây, chuyển sang click/Enter từng frame, bảo toàn dữ liệu và log cũ. Các kết quả kiểm chứng phía trên là lịch sử của phương án cũ.
