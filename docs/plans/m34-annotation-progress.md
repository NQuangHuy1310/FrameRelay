# M34 — Thêm ID và tiến độ Annotation theo frame

Trạng thái: hoàn tất 2026-11-09. Tham chiếu [kiến trúc](../ARCHITECTURE.md).

## Phạm vi và tích hợp

- Annotator được gán thêm ID bằng dialog ngay trên Matrix, khai báo phạm vi tồn tại; Job đánh số tự động cho phép nối ID kế tiếp và cập nhật objectCount trong khóa Job.
- Lưu ranges hoàn thành chờ gửi và ranges đã gửi riêng trên Track, không tạo ô theo toàn bộ kích thước Job. Migration giữ trạng thái/lịch sử cũ.
- Chọn ô mở trạng thái Annotation; hoàn thành hoặc đưa phần chưa gửi về chưa làm theo frame/range. Checkbox cuối hàng hoàn thành các frame còn lại.
- Workflow submission chỉ gửi ranges đã hoàn thành chưa gửi; giữ ngưỡng theo số ID có phần chờ gửi. QC đọc và ghi đúng lượt chứa frame thay vì chỉ lượt gần nhất của ID.
- Mọi ghi kiểm tra assignment/revision, khóa Job; log/notification cùng transaction. Phần đã gửi không đổi lại qua action tiến độ.

## Kiểm chứng

T1: range subtraction/coverage, quyền/revision, gửi từng phần và QC trên hai lượt cùng ID, migration tương thích và rollback trên DB test.

T2: dialog thêm ID, thao tác ô/range và checkbox trên desktop/narrow; lint, typecheck, unit, build, integration và E2E source mới. Ghi checks thực tế sau triển khai.


## Kết quả kiểm chứng — 2026-11-09

- `pnpm lint`, `pnpm typecheck`, `pnpm test` (35/35) và `pnpm build` đạt trên source đã triển khai.
- `TEST_DATABASE_URL=…/framerelay_test pnpm test:integration`: 14/14 đạt, gồm hành trình tiến độ/gửi nhiều phần, rollback và hồi quy cũ. JSON tiến độ được parse bằng Zod trước khi dùng tại contracts server.
- `AUTH_E2E=1 TEST_DATABASE_URL=…/framerelay_test pnpm test:e2e tests/e2e/annotation-progress.spec.ts tests/e2e/job-role-actions.spec.ts tests/e2e/job-error-feedback.spec.ts --workers=2 --output=test-results/m34-final`: 6/6 đạt, desktop/narrow; server mới từ source trên cổng riêng, không dùng image Docker. Không chạy toàn bộ browser suite hoặc đo lại hiệu năng production trong lượt này.
- Các lượt đầu phát hiện thiếu khai báo action nhật ký, nút submit Base UI chưa có type, kỳ vọng DOM/nhãn cũ và fixtures chưa tính log tạo ID; đã sửa và chạy lại đạt. Test DOM giữ các ô/hàng khác, chỉ thay ký hiệu trên hàng được hoàn thành.
- `pnpm db:migrate` áp dụng migration 0012 vào DB local thành công; không xóa dữ liệu hoặc sửa migration đã áp dụng. Dữ liệu cũ backfill theo ranges thật; ID/frame mới không tự hoàn thành.
- Kiểm tra `git diff --check` và đường dẫn Markdown nội bộ của các tài liệu liên quan đạt. Ảnh/browser traces là artifacts trong `test-results/`, không đưa Git.


## Tinh chỉnh action Matrix — 2026-11-09

Theo phản hồi hình ảnh, bỏ kích thước 32px/36px/44px riêng lẻ, gom quy tắc trong CSS của cụm action: cao 44px, nút icon rộng 44px, bo góc 8px, icon 16px, gap 8px và chữ 13px. Giữ variant theo ý nghĩa hành động; popover/dialog không nhận kích thước toolbar.

Kiểm chứng: lint/typecheck, 35 unit tests và build đạt. E2E annotation-progress desktop/narrow 2/2 đạt, đo kích thước thực của mọi nút/icon, kiểm tra nhãn không tràn và chụp toolbar dark mode trong `test-results/m34-actions/`. Không chạy lại integration vì chỉ đổi trình bày toolbar và marker data-icon-only trên các trigger.


## Sắp xếp nhóm và map action — 2026-11-09

Theo phản hồi tiếp theo, toolbar dùng mảng cấu hình nhóm/action có id, điều kiện hiển thị và nội dung; render bằng map với key ổn định. Thứ tự: trước/tiếp → chú giải/lịch sử/ngưỡng → thêm ID/sửa hoặc xác nhận/gửi. Loại bỏ component JobMatrixTools cũ và vạch ngăn riêng; mỗi nhóm có accessible name, khoảng cách nhóm khác khoảng cách nút và wrap theo nhóm ở viewport hẹp. Workflow sửa/xác nhận/gửi cũng render từ mảng, gửi ở cuối.

Static checks, 35 unit tests và build đạt. E2E annotation-progress desktop/narrow 2/2 đạt, kiểm tra thứ tự ba nhóm, gửi là nút cuối, kích thước/nhãn và ảnh dark mode. Lượt role-actions đầu phát hiện selector tooltip không phân biệt tooltip cũ đang đóng; sửa selector theo nhãn chính xác rồi chạy lại đạt 2/2 desktop/narrow, giữ luồng checkbox, QC, sửa/xác nhận và lịch sử.
