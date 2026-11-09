# M30 — Cuộn tải thêm ID và virtual hóa Matrix

Ngày: 2026-11-09. Thay điều hướng trang ID của M29 bằng cuộn tải thêm theo yêu cầu người dùng.

## Cách thực hiện

- Giữ API cursor hữu hạn 50 ID/vùng, không đổi database. TanStack useInfiniteQuery giữ các trang đã tải, hợp nhất Track/cells theo khóa ổn định; truyền AbortSignal cho request.
- Gần cuối viewport bảng tự tải trang tiếp; chặn request trùng, dừng khi hết dữ liệu/đang lưu/editor đang mở. Bảng thiếu chiều cao tự tải đến khi đủ viewport. Tải thêm lỗi giữ các hàng cũ và có thử lại.
- AG Grid dùng client row model với row/column virtualization, rowBuffer nhỏ, chiều cao cố định. Không dựng toàn bộ DOM, không bật autoHeight hoặc suppress virtualization. Chỉ số đã tải thay nút chuyển trang ID. Giữ điều hướng vùng frame 200 cột và workflow/revision/quyền hiện tại.
- Điểm tích hợp: qc-matrix sở hữu infinite query và grid callback trung lập; jobs sở hữu hợp nhất model/action/feedback; không thêm dependency.
- Kiểm chứng: unit merge/dedup, E2E desktop/narrow cuộn 50→100→120, kiểm tra DOM ít hơn tổng ID/cột, giữ scroll/check/sửa khi tải thêm, lỗi/thử lại và đổi vùng frame. Lint/typecheck/unit/build; API/DB không đổi nên không yêu cầu integration mới.

Tham chiếu [kiến trúc](../ARCHITECTURE.md).


## Kết quả — hoàn tất 2026-11-09

- `pnpm lint`, `pnpm typecheck`, `pnpm test`: đạt; 39 tests/13 files. Unit mới kiểm tra hợp nhất trang, giữ dữ liệu cũ và revision mới nhất.
- `pnpm build`: đạt sau sửa kiểu dữ liệu pages mặc định. Không thêm dependency hoặc sửa schema/DB/API; không chạy lại integration ở lượt này.
- E2E toàn bộ trên server source riêng cổng 3109/DB test: 20 đạt, 6 prototype skip, 2 lỗi selector test alert trùng Next route announcer. Đã scope alert trong region bảng và chạy lại role actions desktop/narrow: 2/2 đạt (26,6 giây). Không coi đây là một lượt toàn bộ 22/22 sau sửa selector.
- Hành trình mới kiểm tra lỗi tải thêm 503 và retry, nối 50→100→120 ID, giữ scroll sau nối trang, cuộn đến ID 120 rồi về 1, số UUID hàng DOM < 50 và số cột DOM < 100 khi đã tải 120 ID × 200 frame; tiếp tục hoàn thành/gửi/QC/sửa/xác nhận/lịch sử.
- Đã xem ảnh narrow sau kiểm chứng: bỏ nút chuyển trang ID, trạng thái tải thêm hiện dưới bảng, cột hoàn thành và frame vẫn thao tác được. Lượt E2E jobs desktop/narrow đạt, gồm đổi vùng frame, refresh, ranges cũ và cuộn bảng riêng.
- `git diff --check`: đạt. Các trang đã tải được giữ trong bộ nhớ/query cache; DOM được virtual hóa theo viewport, không tuyên bố bộ nhớ không tăng theo lượng dữ liệu đã tải.

Ghi nhận tại kiểm tra cuối: sau lượt unit 39/39 và E2E, các file unit tests của jobs (`job-matrix-rows.test.ts`, `job-action-feedback.test.ts`, `schemas.test.ts`) không còn trong workspace do thay đổi ngoài lượt này. Không khôi phục hoặc ghi đè thay đổi đó. Kết quả 39/39 là bằng chứng tại thời điểm chạy, không khẳng định bộ test hiện tại còn nguyên; unit merge mới cũng nằm trong file đã bị gỡ. Source triển khai infinite scroll vẫn còn. Kiểm tra Prettier cuối bỏ qua các file không còn tồn tại.
