# Contract đọc vùng QC Matrix

Contract kỹ thuật đã kiểm tra bằng fixture tại [region-contract.ts](../../src/features/qc-matrix/region-contract.ts). Đã có API đọc nghiệp vụ riêng theo submission tại M12/T1.1; phần JSON bên dưới mô tả contract prototype. Các trạng thái dưới đây chỉ đủ để thử đọc/editor; không định nghĩa chuyển trạng thái Fixed hoặc quyền sửa.

## Đầu vào và giới hạn

```json
{"jobId":"prototype-job","startFrame":0,"endFrame":99,"trackLimit":50}
```

- `startFrame` và `endFrame` là integer không âm, tối đa 2.147.483.647; biên đóng hai đầu, `20–40` có 21 frame. Tối đa 200 frame/request, mặc định đề xuất 100.
- `trackLimit`: 1–50. Track sắp theo ID tăng dần (so sánh thứ tự chuỗi, server cần collation nhất quán); `afterTrackId` là ID cuối trang trước, giới hạn trong cùng Job. Không dùng offset theo số lượng ô. M12 cần index/ID bảo đảm thứ tự ổn định; không sắp chuỗi theo nhãn hiển thị.
- Payload JSON UTF-8 tối đa 2 MiB; tối đa 10.000 kết quả ô, 32 mã/ô, ID/mã ≤ 80 ký tự, nhãn ≤ 240 ký tự, 200 ranges/Track. Không tự cắt payload hoặc bỏ ô khi vượt ngưỡng. Server tương lai cần giới hạn body/response trước parse/buffering; validator hiện kiểm tra đối tượng JSON đã nhận.
- Zod strict từ chối trường lạ, range đảo hoặc cửa sổ quá giới hạn. M12 nên trả lỗi ổn định `INVALID_REGION` (400), `REGION_TOO_LARGE` (413), lỗi quyền đã sanitize; prototype hiện chỉ ném lỗi cục bộ, chưa có mapping HTTP.

## Kết quả thưa và ý nghĩa dữ liệu vắng mặt

```json
{
  "query":{"jobId":"prototype-job","startFrame":0,"endFrame":3,"trackLimit":50},
  "tracks":[{"id":"track-000001","label":"Track 1","ranges":[{"start":1,"end":3}]}],
  "cells":[
    {"trackId":"track-000001","frame":2,"result":{"review":"reviewed","errorCodes":[]}},
    {"trackId":"track-000001","frame":3,"result":{"review":"reviewed","errorCodes":["P","T"]}}
  ],
  "nextTrackId":null
}
```

| Vị trí trong ví dụ | Ý nghĩa | Hiển thị thử nghiệm |
| --- | --- | --- |
| Frame 0 ngoài `ranges` | Ô không tồn tại | — Không tồn tại; không sửa |
| Frame 1 trong `ranges`, không có kết quả | Tồn tại, chưa QC | ○ Chưa QC |
| Frame 2, `reviewed` và `[]` | Đã QC không lỗi | ✓ Không lỗi |
| Frame 3, `reviewed` và `["P","T"]` | Có nhiều mã lỗi | ! P, T |

Có thể gửi rõ `{ "review":"pending", "errorCodes":[] }`; không chấp nhận pending có mã, mã trùng, ô trùng, ô ngoài ranges hoặc Track ngoài trang. Mã là dữ liệu từ danh mục, M12 phải kiểm tra mã thuộc danh mục của Job; Zod hiện chỉ kiểm tra hình dạng. Ranges trả về phải được cắt trong cửa sổ, tăng dần và không chồng. Không trả toàn bộ ranges của video. Việc nguồn dữ liệu biểu diễn Track xuất hiện ngắt quãng vẫn chờ M07; contract có thể nhận nhiều ranges nhưng chưa triển khai nghiệp vụ khai báo chúng.

`nextTrackId` là ID cuối trang khi còn Track, `null` khi hết. Trang rỗng: `tracks:[]`, `cells:[]`, `nextTrackId:null`. Chuyển cửa sổ frame giữ lựa chọn Track/cursor; chọn trang Track đầu bỏ cursor. Frame ngoài giới hạn Job phải do M12 validate theo dữ liệu Job thật. Fixture kiểm chứng cửa sổ đầu/cuối, vượt frame dữ liệu cho ranges rỗng và trang Track cuối/rỗng; không suy rộng thành quy tắc cho API nghiệp vụ.

## Hướng tích hợp M12

- Tải chỉ Track của trang, ranges giao cửa sổ và kết quả trong cửa sổ. Virtualization chỉ giảm DOM, không thay query giới hạn dữ liệu.
- Đề xuất B-tree `tracks(job_id, id)` cho keyset, unique `qc_cells(job_id, track_id, frame)` cho đọc vùng/định danh ô; lookup mã lỗi theo ID ô. Nếu ranges tách bảng, kiểm chứng index theo `(track_id, start_frame)` cùng filter `end_frame >= startFrame` bằng EXPLAIN trên DB test, rồi mới chọn GiST nếu dữ liệu thực cần. Đây chưa phải migration hay index đã đo trên PostgreSQL.
- Khi Job hoặc danh mục thay đổi, cần snapshot/revision phù hợp, quyền đọc/sửa ở server và Zod cho cả request/response. Response validator không thay authorization, kiểm tra frame bound của Job hoặc kiểm tra mã hợp lệ.
- Giữ [grid](../../src/features/qc-matrix/components/matrix-grid.tsx), [editor](../../src/features/qc-matrix/components/error-code-editor.tsx) và contract làm cơ sở tích hợp; CSS hiện thuộc prototype, phải áp dụng lại khi dựng UI thật. Giới hạn sửa trong bộ nhớ và mô phỏng trạng thái chỉ nằm trong `prototype/`.

## API nghiệp vụ M12/T1.1

GET `/api/submissions/[submissionId]/matrix?startFrame=20&endFrame=119&trackLimit=50` yêu cầu session; owner hoặc cặp được gán hiện tại được đọc. Query strict từ chối trường lạ, query key lặp, UUID cursor không thuộc submission và bounds ngoài Job. Response có `submissionId`, `jobId`, `query`, `tracks`, `cells`, `nextTrackId`; mỗi cell thêm `revision` và `resolution`. Các Track/ranges chỉ thuộc submission và giao cửa sổ, không dùng toàn bộ Track của Job. Cursor thuộc submission được giữ khi đổi cửa sổ. Không có ô lưu nghĩa là chưa QC; vùng không giao submission trả tracks/cells rỗng. Tối đa 200 frame/50 Track/32 mã mỗi ô và 2 MiB; response quá lớn trả 413. Các lỗi validation hiện dùng HTTP 400 và thông báo đã sanitize theo HTTP helper chung, chưa có mã lỗi chuỗi riêng.

Dữ liệu đọc trong cùng transaction read-only repeatable-read. Unique `qc_cells(submission_id, track_id, frame)` phục vụ đọc và định danh kết quả từng lượt; indexes FK hỗ trợ scope và catalog. FK giữ đúng Job/Track/submission/group/catalog; kiểm tra frame thuộc ranges và chuyển trạng thái ghi sẽ do mutation service T2/T3 đảm nhiệm. Chưa có API ghi hoặc UI Matrix nghiệp vụ.
