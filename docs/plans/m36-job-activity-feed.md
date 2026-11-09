# M36 — Lịch sử Job cuộn tải thêm

Tham chiếu [kiến trúc](../ARCHITECTURE.md), [design system](../engineering/design-system.md).

## Phạm vi và tích hợp

- Giữ header, nút đóng và bộ lọc ngoài vùng cuộn của dialog; danh sách riêng cao hữu hạn theo viewport.
- Tách item và cấu hình nhãn/badge theo action trong feature activity, giữ chi tiết trước/sau.
- Dùng TanStack `useInfiniteQuery`, cursor API hiện tại; tự tải khi sentinel gần cuối vùng cuộn, có nút tải thêm/thử lại cho bàn phím và khi lỗi.
- Thêm query `action` tùy chọn, validate bằng enum hiện có, lọc trước limit ở server. Giữ authorization, thứ tự timestamp/UUID và cursor theo Job. Query cache tách theo Job/action; đổi bộ lọc đưa danh sách về đầu.
- Không thay schema DB, dependency hoặc workflow ghi lịch sử.

## Kiểm chứng

- Lint, typecheck, unit, build; E2E desktop/narrow cho header, badge, bộ lọc, tải thêm và retry.
- Integration trên DB test riêng cho lọc xuyên trang, cursor và quyền. Ghi rõ giới hạn nếu môi trường không có DB test.

## Kết quả — 2026-11-09

- `pnpm lint`, `pnpm typecheck`, `pnpm test` (14 tests), `pnpm build`: đạt.
- `TEST_DATABASE_URL=… pnpm exec tsx --conditions=react-server --test --test-concurrency=1 tests/integration/job-role-actions.test.ts`: 1/1 đạt trên DB test riêng. Bổ sung kiểm tra action qua nhiều cursor không trùng/thiếu, action không có kết quả, action sai và người ngoài bị từ chối.
- `AUTH_E2E=1 TEST_DATABASE_URL=… pnpm test:e2e tests/e2e/job-role-actions.spec.ts`: 2/2 đạt desktop/narrow từ server source mới. Lọc Gửi QC dùng API thật; tải thêm 20→25 và lỗi 503/retry dùng route fixture để tái hiện ổn định. Header giữ bounding box sau cuộn, filter/nút đóng vẫn hiển thị; đã xem ảnh cả hai viewport.
- Chỉ chạy integration/E2E liên quan, không khẳng định toàn bộ suite auth/DB đã chạy. Không đổi dependency/schema DB.

## Bổ sung bố cục và số lượng

Item dùng hai phía: người/nội dung bên trái, badge/thời điểm bên phải trên desktop; mobile cho nội dung xuống hàng. Select shared đặt cạnh tổng số kết quả theo action. API trả `total` đếm toàn bộ scope Job/action, không áp cursor, trong transaction đọc hiện tại. Kiểm tra tổng không đổi khi tải trang tiếp, tổng theo filter và bố cục desktop/narrow.

Kiểm chứng phần bổ sung: lint/typecheck/14 unit/build đạt; integration role actions 1/1 đạt với total=3 xuyên cursor và total=0 khi rỗng; E2E role actions 2/2 desktop/narrow đạt, tổng Gửi QC=2 qua API thật và tổng fixture=25 khi mới tải 20 item. Đã xem lại ảnh hai viewport.

Bổ sung menu Select: giữ component shared Base UI, tắt alignItemWithTrigger để popup nằm dưới trigger/cách 6px, thêm padding và item 36px. Lint/typecheck/14 unit đạt; 2 E2E desktop/narrow xác minh data-slot popup và vị trí dưới trigger, tiếp tục workflow lọc/tải thêm/retry.

## Lọc theo người thực hiện

Thêm query actorId được validate theo ID auth hiện tại, kết hợp AND với action trước count/limit. Response có actors distinct theo toàn Job, không theo cursor/action/actor để bộ chọn không mất lựa chọn khi kết quả rỗng. Giữ Job access trước mọi truy vấn. Cache và key vùng cuộn bao gồm actorId. Hai Select shared cùng tổng số kết quả, xếp dọc trên mobile. Kiểm chứng tổ hợp filter, người không có lịch sử, cursor và quyền trên DB test; E2E thay người và khôi phục tất cả.

Kiểm chứng bộ lọc người: integration 1/1 đạt, lint/typecheck/14 unit đạt; E2E cuối 2/2 desktop/narrow đạt sau khi sửa selector status và giữ actors từ cache trong lúc chuyển query. Tổ hợp QC + Gửi QC trả 0; chọn tất cả thao tác chỉ hiện log QC; khôi phục tất cả người và tải thêm/retry hoạt động. Đã xem ảnh mobile.

Build production sau bổ sung actorId/actors: đạt. Không thay schema DB hoặc dependency.
