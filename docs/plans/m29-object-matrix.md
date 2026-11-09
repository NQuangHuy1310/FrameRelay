# M29 — Ma trận theo số lượng object

Ngày: 2026-11-09. Theo yêu cầu mới, thay quyết định M28 về không tạo ID từ objectCount.

## Cách thực hiện

- Jobs cung cấp ID số từ 1 đến objectCount theo trang tối đa 50 hàng. Khởi tạo các ID còn thiếu và ranges toàn Job trong transaction khi đọc trang; giữ nguyên ID/ranges/kết quả hiện hữu. Không cấp phát toàn bộ objectCount trong bộ nhớ hoặc DB một lần. Job cũ không có objectCount tiếp tục đọc Track đã khai báo.
- Contract đọc vùng của jobs sở hữu việc chuẩn bị trang; qc-matrix gọi contract này trong transaction ghi, sau session/membership và kiểm tra bounds/cursor. GET review có thể khởi tạo dữ liệu mặc định, không hoàn thành hoặc gửi QC. Giữ UUID để các mutation/revision hiện hữu hoạt động.
- MatrixGrid nhận cấu hình cột cuối qua props; bỏ Class riêng màn Job, giữ prototype. Jobs render checkbox có tên ID và trạng thái cuối hàng, giữ gửi theo ngưỡng/gửi sớm, sửa và xác nhận lỗi. Gỡ selector và checkbox footer.
- Kiểm chứng: unit cột/hàng, integration trang 1/2/3, retry/concurrency và quyền trên DB test; E2E desktop/narrow, lint/typecheck/test/build. Không đổi schema/dependency.

Tham chiếu [kiến trúc](../ARCHITECTURE.md).


## Kết quả kiểm chứng — hoàn tất 2026-11-09

- `pnpm lint`, `pnpm typecheck`, `pnpm test`: đạt; 38 unit tests/13 files.
- `pnpm build`: đạt ngoài sandbox; lượt sandbox kẹt Turbopack đã dừng.
- `pnpm test:integration` với PostgreSQL test cổng 5433: 13/13 đạt, gồm Job 120 object, đọc đồng thời và trạng thái gửi QC. Không đọc/chỉnh dữ liệu DB dev.
- E2E toàn bộ: 20 đạt, 6 prototype skip, 2 lỗi selector trong jobs.spec.ts. Đã đổi test lấy UUID Track từ API thay vì phụ thuộc DOM pinned columns; chạy lại jobs.spec.ts desktop/narrow đạt 2/2 (26 giây). Role actions desktop/narrow chạy lại đạt 2/2 (28,2 giây toàn lượt hai files trước khi sửa selector cuối), gồm 120 object, đổi trang, check từng hàng, ngưỡng/gửi sớm, QC/sửa/xác nhận và log. Feedback overlap desktop/narrow đạt trong lượt toàn bộ. Không khẳng định có một lượt toàn bộ 22/22 sau sửa selector.
- Đã xem ảnh desktop và narrow: ID trái, Hoàn thành phải, Class ẩn, chỉ bảng cuộn dữ liệu. `git diff --check` đạt.

Giữ ranges/result cũ, API Track cũ và Job không có objectCount; không có migration hoặc dependency mới. GET review khởi tạo lười ID mặc định như mô tả ở trên.
