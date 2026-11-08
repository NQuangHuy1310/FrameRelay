# M08 — Prototype kỹ thuật QC Matrix

Trạng thái: Phase 2; chưa bắt đầu. Ngày lập: 2026-11-09.

## Mục tiêu và phụ thuộc

Sau khảo sát M07; prototype độc lập không lưu DB có thể làm khi các quyết định còn mở được ghi rõ.

Đây là kế hoạch triển khai, chưa phải hành vi hiện có. Tham chiếu [kiến trúc hiện tại](../ARCHITECTURE.md), [yêu cầu MVP](../product/mvp-requirements.md), [decision log](../decisions.md) và [hướng dẫn kiểm thử](../engineering/testing.md).

## Điểm tích hợp

Theo [kiến trúc](../ARCHITECTURE.md), feature chứa UI/contract, app chỉ nối route. Chưa gọi DB hay cấp quyền giả. Prototype là phép kiểm tra kỹ thuật; semantics trạng thái cuối cùng lấy từ M07.

Các đường dẫn feature/route mới bên dưới là vị trí dự kiến; xác nhận tên và contract trước khi viết code. Không thêm dependency, đổi lockfile hoặc cài skill mới mà chưa có phê duyệt tương ứng.

## T1 — Dựng prototype có giới hạn

**WHAT:** Dùng AG Grid Community với custom editor chọn nhiều mã lỗi; kiểm tra Enter/Escape/Tab, commit/cancel, focus, tiếng Việt và trạng thái phân biệt bằng chữ/ký hiệu. Fixture chỉ phục vụ prototype riêng, không giả thành dữ liệu thật trên trang chính.

**WHERE:** src/features/qc-matrix/; entry point thử nghiệm tách khỏi workflow chính.

**VERIFY:** Thao tác hoàn toàn bằng bàn phím, không mất lựa chọn khi cuộn; không dùng tính năng Enterprise; đọc skill UI/React đã cài và guide Next.js local trước khi viết code.

## T2 — Đo tải và chốt cửa sổ dữ liệu

**WHAT:** Thu thập kích thước dữ liệu/máy đích; đo tập dữ liệu gần thực tế và trường hợp lớn hơn. Thử cửa sổ 100–200 frame, giới hạn Track, ghi thời gian render/editor và bộ nhớ; ghi cấu hình máy, dữ liệu và ngưỡng đạt trước khi nghiệm thu.

**WHERE:** src/features/qc-matrix/; tests/e2e/; kết quả bổ sung tại plan này.

**VERIFY:** Có số đo tái lập; DOM và dữ liệu tăng theo cửa sổ thay vì toàn video. Virtualization không được dùng làm bằng chứng đã giảm truy vấn.

## T3 — Định nghĩa contract đọc theo vùng

**WHAT:** Chốt query Job + Track + cửa sổ frame, giới hạn payload, pagination và kết quả ô thưa. Ghi đề xuất index cho M12; chỉ tái sử dụng phần prototype đã đạt và loại bỏ route thử trước bàn giao.

**WHERE:** docs/engineering/design-system.md; contract dự kiến trong src/features/qc-matrix/.

**VERIFY:** Contract phân biệt ô không tồn tại, ô chưa QC và ô đã QC không lỗi; có loading/error/empty và vùng cuộn ngang riêng.

## Điều kiện qua mốc

Editor/focus và hiệu năng đạt ngưỡng đã ghi; có quyết định cửa sổ dữ liệu cho M12. Chạy lint, typecheck, unit khi có logic thuần, build và E2E prototype trên source hiện tại.

Trước nghiệm thu, ghi tại đây file thay đổi, checks đã chạy, kết quả và vấn đề còn lại. Chỉ đánh dấu hoàn tất khi có bằng chứng; không coi việc viết plan là hoàn thành triển khai.
