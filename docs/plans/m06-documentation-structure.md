# M06 — Tổ chức hệ thống tài liệu

Trạng thái: hoàn tất 2026-11-09. Ngày lập: 2026-11-09.

## Bối cảnh và mục tiêu

Tài liệu đang đặt chung yêu cầu, hướng dẫn kỹ thuật và hồ sơ setup ở cấp đầu `docs/`. Chưa có trang bắt đầu đọc hoặc quy tắc chọn nơi cập nhật. Tổ chức lại tài liệu theo mục đích, giữ nội dung nghiệp vụ và bằng chứng lịch sử.

## Cấu trúc và tích hợp

- Giữ [kiến trúc hiện tại](../ARCHITECTURE.md), roadmap và decision log ở cấp đầu để tiếp tục làm điểm tham chiếu chung.
- Đưa yêu cầu vào `product/`, hướng dẫn kỹ thuật vào `engineering/`, registry skills vào `agents/` và hồ sơ setup vào `archive/setup/`.
- Giữ milestone plans trong `plans/`, kể cả kế hoạch đã hoàn tất. Giữ tên lịch sử `Development-Setup-Plan.md`.
- Thêm `docs/README.md` làm chỉ mục và nguồn quy tắc bảo trì tài liệu. Cập nhật entry points ở README root, AGENTS.md và design/README.md.
- Không thay đổi source, dependencies, cấu hình chạy hoặc quyết định sản phẩm còn mở.

## T1 — Phân loại và di chuyển

**WHAT:** Gom tài liệu theo vai trò, chuẩn hóa tên tài liệu hiện hành về kebab-case; giữ nội dung lịch sử và cập nhật liên kết tương đối sau di chuyển.

**WHERE:** `docs/product/`, `docs/engineering/`, `docs/agents/skills.md`, `docs/archive/setup/` và các tài liệu tham chiếu chúng.

**VERIFY:** Kiểm tra toàn bộ liên kết Markdown nội bộ trong tài liệu dự án; tìm đường dẫn cũ trong tài liệu hiện hành. Những đường dẫn mô tả thời điểm setup được giữ như bằng chứng lịch sử.

## T2 — Quy tắc và điều hướng

**WHAT:** Viết chỉ mục, thứ tự đọc, trách nhiệm từng nguồn, quy tắc tên/trạng thái/liên kết và quy trình cập nhật. Phân biệt hướng dẫn cho tính năng tương lai với hành vi đã triển khai.

**WHERE:** `docs/README.md`, `AGENTS.md`, `README.md`, `docs/ROADMAP.md`, các hướng dẫn kỹ thuật.

**VERIFY:** Mỗi tài liệu có nơi tra cứu từ chỉ mục; AGENTS.md khớp quy tắc mới; architecture không liên kết ngược tới roadmap/plans. Chạy `git diff --check`. Không chạy kiểm thử ứng dụng/DB vì chỉ thay đổi Markdown.

## Kết quả nghiệm thu — 2026-11-09

- T1/T2 hoàn tất: di chuyển 9 tài liệu; thêm chỉ mục và quy tắc bảo trì; cập nhật entry points và liên kết trong tài liệu dự án.
- Danh sách quyết định nghiệp vụ còn mở được tập trung tại decision log; MVP dẫn tới nguồn này. Phần hướng triển khai cũ trong MVP dẫn sang roadmap và stack hiện hành.
- Đã kiểm tra bằng script Python chạy trực tiếp: 20 file Markdown, 121 liên kết nội bộ đều có đích hợp lệ; anchor Markdown được kiểm tra theo heading. Chỉ mục dẫn trực tiếp tới đủ 16 tài liệu còn lại trong `docs/`.
- Không còn đường dẫn tài liệu cũ trong nhóm hiện hành; đường dẫn dạng văn bản của hồ sơ setup được giữ và có ghi chú lịch sử. Architecture không liên kết ngược tới roadmap/plans.
- `git diff --check` qua. Không chạy lint/typecheck/unit/build/E2E hoặc DB integration vì chỉ thay đổi Markdown; không khởi động dịch vụ, thêm dependency hay sửa cấu hình runtime.
- Liên kết Internet không được kiểm tra trong đợt sắp xếp này.
