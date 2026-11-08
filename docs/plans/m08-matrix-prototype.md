# M08 — Prototype kỹ thuật QC Matrix

Trạng thái: hoàn tất prototype kỹ thuật 2026-11-09; M07 vẫn còn quyết định nghiệp vụ mở. Ngày lập: 2026-11-09.

## Mục tiêu và phụ thuộc

Sau khảo sát M07; prototype độc lập không lưu DB có thể làm khi các quyết định còn mở được ghi rõ.

Đây là kế hoạch triển khai, chưa phải hành vi hiện có. Tham chiếu [kiến trúc hiện tại](../ARCHITECTURE.md), [yêu cầu MVP](../product/mvp-requirements.md), [decision log](../decisions.md) và [hướng dẫn kiểm thử](../engineering/testing.md).

## Điểm tích hợp

Theo [kiến trúc](../ARCHITECTURE.md), feature chứa UI/contract, app chỉ nối route. Chưa gọi DB hay cấp quyền giả. Prototype là phép kiểm tra kỹ thuật; semantics trạng thái cuối cùng lấy từ M07.

Các đường dẫn feature/route mới bên dưới là vị trí dự kiến; xác nhận tên và contract trước khi viết code. Không thêm dependency, đổi lockfile hoặc cài skill mới mà chưa có phê duyệt tương ứng.

## Cách theo dõi và checklist chuẩn bị

Các checklist bên dưới chia nhỏ T1–T3 trong [lộ trình](../ROADMAP.md); không thay thế trạng thái milestone tại đó. Thực hiện theo thứ tự chuẩn bị → T1 → T2 → T3 → nghiệm thu. Nếu kết quả đo buộc đổi editor hoặc cửa sổ dữ liệu, quay lại task liên quan và kiểm chứng lại.

Chỉ đánh dấu `[x]` khi có kết quả kiểm chứng; ghi đường dẫn file/test hoặc số đo tại mục bằng chứng cuối plan. Mục bị chặn giữ `[ ]`, ghi lý do và quyết định cần bổ sung; không coi việc viết checklist là hoàn thành task.

- [x] **P1 — Rà phụ thuộc:** Đọc quyết định M07 hiện hành; ghi rõ phần khảo sát kỹ thuật làm được độc lập và phần semantics còn chờ xác nhận. Không tự chốt quyền hoặc workflow nghiệp vụ.
- [x] **P2 — Xác định phạm vi code:** Chọn entry point thử nghiệm và các module dự kiến dưới `src/features/qc-matrix/`; app chỉ nối route, không nối DB hoặc workflow chính.
- [x] **P3 — Rà hướng dẫn triển khai:** Đọc skill UI/React phù hợp trong [registry](../agents/skills.md), guide Next.js local và API của phiên bản AG Grid đã cài; xác nhận khả năng dùng Community mà không thêm dependency.

## T1 — Dựng prototype có giới hạn

**WHAT:** Dùng AG Grid Community với custom editor chọn nhiều mã lỗi; kiểm tra Enter/Escape/Tab, commit/cancel, focus, tiếng Việt và trạng thái phân biệt bằng chữ/ký hiệu. Fixture chỉ phục vụ prototype riêng, không giả thành dữ liệu thật trên trang chính.

**WHERE:** src/features/qc-matrix/; entry point thử nghiệm tách khỏi workflow chính.

**VERIFY:** Thao tác hoàn toàn bằng bàn phím, không mất lựa chọn khi cuộn; không dùng tính năng Enterprise; đọc skill UI/React đã cài và guide Next.js local trước khi viết code.

### Checklist T1

- [x] **T1.1 — Fixture xác định:** Tạo dữ liệu giả lập tái lập được gồm Job, Track, frame và danh mục mã lỗi có nhãn tiếng Việt/chữ dài; fixture chỉ được dùng tại prototype.
- [x] **T1.2 — Khung Matrix:** Dựng grid Community tại entry point riêng; có định danh ổn định cho Track/frame và vùng cuộn ngang riêng, không làm tràn ngang toàn trang.
- [x] **T1.3 — Editor nhiều mã lỗi:** Cho phép chọn/bỏ nhiều mã lỗi trong một ô; phân biệt lựa chọn đang sửa với giá trị đã commit, kiểm tra mở lại editor giữ đúng giá trị.
- [x] **T1.4 — Bàn phím và focus:** Kiểm chứng mở/chọn bằng bàn phím, Enter commit, Escape cancel và Tab chuyển ô; ghi rõ hành vi focus sau mỗi thao tác, không mắc kẹt trong editor.
- [x] **T1.5 — Cuộn và trạng thái:** Kiểm chứng cuộn ra/vào vùng render không làm mất giá trị đã commit; trạng thái có chữ/ký hiệu và không chỉ dựa vào màu. Dữ liệu trong bộ nhớ không được mô tả là lưu bền vững.
- [x] **T1.6 — Kiểm tra giao diện:** Kiểm tra desktop, viewport 375–390px, zoom 200%, tiếng Việt/chữ dài và loading/error/empty mô phỏng; ghi kết quả và lỗi còn lại.
- [x] **T1.7 — Hồi quy editor:** Bổ sung E2E cho chọn/bỏ nhiều mã, commit/cancel, chuyển focus và cuộn; chỉ thêm unit tests khi có logic thuần cần kiểm chứng.

## T2 — Đo tải và chốt cửa sổ dữ liệu

**WHAT:** Thu thập kích thước dữ liệu/máy đích; đo tập dữ liệu gần thực tế và trường hợp lớn hơn. Thử cửa sổ 100–200 frame, giới hạn Track, ghi thời gian render/editor và bộ nhớ; ghi cấu hình máy, dữ liệu và ngưỡng đạt trước khi nghiệm thu.

**WHERE:** src/features/qc-matrix/; tests/e2e/; kết quả bổ sung tại plan này.

**VERIFY:** Có số đo tái lập; DOM và dữ liệu tăng theo cửa sổ thay vì toàn video. Virtualization không được dùng làm bằng chứng đã giảm truy vấn.

### Checklist T2

- [x] **T2.1 — Xác định tải thử:** Thu thập số Track, số frame, mật độ ô có dữ liệu và máy đích; ghi cấu hình gần thực tế cùng một cấu hình lớn hơn. Nếu chưa có dữ liệu thực, ghi rõ giả định và giới hạn kết luận.
- [x] **T2.2 — Đặt ngưỡng trước khi đo:** Ghi ngưỡng thời gian render, mở/commit editor và bộ nhớ; nêu cách đo, số lần chạy, browser và chế độ dev/production để có thể tái lập.
- [x] **T2.3 — Thử các cửa sổ:** So sánh cửa sổ 100 và 200 frame với giới hạn Track được ghi rõ; chuyển cửa sổ chỉ cấp dữ liệu trong vùng cho grid, không dựng toàn video rồi chỉ ẩn DOM.
- [x] **T2.4 — Ghi số đo:** Đo render, tương tác editor, bộ nhớ, số phần tử DOM và lượng dữ liệu nạp cho từng cấu hình; lưu lệnh/kịch bản chạy cùng kết quả đạt hoặc chưa đạt.
- [x] **T2.5 — Kiểm tra khi tăng tải:** Giữ cửa sổ cố định và tăng tổng frame/Track; đối chiếu DOM và dữ liệu nạp để phát hiện phần vẫn tăng theo toàn bộ dataset. Prototype không có DB nên chưa kết luận hiệu năng truy vấn thật.
- [x] **T2.6 — Chọn cấu hình đề xuất:** Ghi cửa sổ frame, giới hạn Track và trade-off dựa trên số đo; nếu chưa đạt, điều chỉnh rồi chạy lại các phép đo bị ảnh hưởng trước khi chuyển T3.

## T3 — Định nghĩa contract đọc theo vùng

**WHAT:** Chốt query Job + Track + cửa sổ frame, giới hạn payload, pagination và kết quả ô thưa. Ghi đề xuất index cho M12; chỉ tái sử dụng phần prototype đã đạt và loại bỏ route thử trước bàn giao.

**WHERE:** docs/engineering/design-system.md; contract dự kiến trong src/features/qc-matrix/.

**VERIFY:** Contract phân biệt ô không tồn tại, ô chưa QC và ô đã QC không lỗi; có loading/error/empty và vùng cuộn ngang riêng.

### Checklist T3

- [x] **T3.1 — Đầu vào đọc vùng:** Mô tả Job, lựa chọn/phân trang Track và biên frame đóng hai đầu; nêu giới hạn cửa sổ/payload, validation và lỗi khi vượt giới hạn theo kết quả T2.
- [x] **T3.2 — Đầu ra ô thưa:** Có ví dụ payload cho ô không tồn tại, ô chưa QC, ô đã QC không lỗi và ô có nhiều mã lỗi; quy định rõ dữ liệu vắng mặt, không suy diễn ô trống là đã QC.
- [x] **T3.3 — Điều hướng dữ liệu:** Mô tả pagination, thứ tự Track và cách chuyển cửa sổ; kiểm chứng biên đầu/cuối, vùng rỗng và giới hạn payload bằng fixture. Phần phụ thuộc quyết định M07 còn mở phải được ghi rõ.
- [x] **T3.4 — Contract và giao diện:** Ghi contract tại module hẹp dự kiến của feature, dùng Zod cho dữ liệu đi qua trust boundary; kiểm chứng loading/error/retry/empty và focus khi thay vùng dữ liệu.
- [x] **T3.5 — Bàn giao cho M12:** Ghi đề xuất index gắn với query đọc vùng, phần prototype có thể tái sử dụng và giới hạn chưa được DB thật kiểm chứng; không tạo migration trong M08.
- [x] **T3.6 — Đồng bộ tài liệu:** Cập nhật quy tắc UI đã kiểm chứng trong [design system](../engineering/design-system.md); chỉ cập nhật architecture cho ranh giới/flow thực sự đã có code, không mô tả contract dự kiến như backend đang chạy.

## Điều kiện qua mốc

Editor/focus và hiệu năng đạt ngưỡng đã ghi; có quyết định cửa sổ dữ liệu cho M12. Chạy lint, typecheck, unit khi có logic thuần, build và E2E prototype trên source hiện tại.

Trước nghiệm thu, ghi tại đây file thay đổi, checks đã chạy, kết quả và vấn đề còn lại. Chỉ đánh dấu hoàn tất khi có bằng chứng; không coi việc viết plan là hoàn thành triển khai.

### Checklist nghiệm thu

- [x] **N1 — Đủ bằng chứng:** T1–T3 đã đạt tiêu chí; ghi file thay đổi, kịch bản editor, cấu hình tải, ngưỡng, số đo và quyết định cửa sổ dữ liệu trong mục bên dưới.
- [x] **N2 — Checks trên source hiện tại:** Chạy `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm test:e2e` và `pnpm test` khi có logic thuần; ghi rõ lệnh, kết quả và kiểm tra chưa chạy cùng lý do. M08 không đổi DB nên không yêu cầu DB integration.
- [x] **N3 — Kết thúc thử nghiệm:** Ghi phần giữ lại cho M12; loại bỏ route thử trước bàn giao, chạy lại checks bị ảnh hưởng và bảo đảm fixture không xuất hiện trên workflow chính. Giữ bằng chứng E2E/số đo đã chạy trước khi gỡ route.
- [x] **N4 — Cập nhật trạng thái:** Chỉ khi nghiệm thu đạt, cập nhật ngày hoàn tất tại plan và các task T1–T3/M08 trong roadmap; ghi vấn đề còn lại và phụ thuộc chuyển sang M12.

## Bằng chứng và kết quả thực hiện

Ngày kiểm chứng: 2026-11-09. Prototype độc lập; không xác nhận thay các quyết định M07 còn mở.

| Nhóm task | Bằng chứng | Kết quả / giới hạn |
| --- | --- | --- |
| Chuẩn bị | Đối chiếu architecture, requirements, decisions, stack, design/testing guides và registry; đọc hai skill UI/React đã cài, Next local `use-client`/lazy-loading và type definitions AG Grid 36.3.0 | Chỉ dùng Community hiện có; không đổi manifest/lockfile. Các quyền ô, membership, Job bounds, nguồn ranges gián đoạn và log vẫn thuộc M07/M12 |
| T1 | [Grid](../../src/features/qc-matrix/components/matrix-grid.tsx), [editor](../../src/features/qc-matrix/components/error-code-editor.tsx), [fixture](../../src/features/qc-matrix/prototype/fixture.ts), [UI thử](../../src/features/qc-matrix/prototype/prototype-page.tsx), [E2E](../../tests/e2e/matrix-prototype.spec.ts) | Multi-select, bỏ mã, commit/cancel, Enter/Tab/Shift+Tab và focus; cuộn ngang/dọc ra/vào DOM, chuyển cửa sổ và mở lại giữ commit, reload mất dữ liệu đúng mô tả. Desktop, 375px/390px, CSS zoom 200%, tiếng Việt/chữ dài, reduced motion và states mô phỏng đạt |
| T2 | [36 mẫu đo gốc](m08-matrix-measurements.json), kịch bản E2E và phương pháp bên dưới | Cả hai quy mô giả lập đạt ngưỡng; chọn mặc định 100 frame, tối đa 200 frame × 50 Track/request; không giới hạn tổng Job từ cửa sổ UI |
| T3 | [Contract Zod](../../src/features/qc-matrix/region-contract.ts), [unit tests](../../src/features/qc-matrix/region-contract.test.ts), [mô tả/ví dụ/index đề xuất](../engineering/matrix-region-contract.md) | Phân biệt đủ bốn trường hợp ô, range đóng, keyset Track, payload 2 MiB, vùng rỗng/biên, duplicate và invalid input. Chưa có API/DB/quyền; index cần EXPLAIN ở M12 |
| Nghiệm thu | Commands/checks bên dưới; [harness](../../scripts/matrix-prototype.mts); [architecture](../ARCHITECTURE.md), [design system](../engineering/design-system.md), [testing](../engineering/testing.md), [chỉ mục](../README.md) | Route thử đã gỡ, fixture không nối `/`; giữ module/fixture/E2E/harness để tái lập và tích hợp M12. Không tạo migration hoặc commit |

### Môi trường, cách đo và ngưỡng đặt trước

- Apple M3 Pro arm64, RAM 36 GiB, macOS 26.7; Chromium 158.0.8127.18 headless; viewport 1440 × 900; Next.js 16.4.5 standalone production trên source hiện tại, assets/font local. Một worker để tránh đo cùng lúc.
- Người dùng xác nhận màn hình chỉ quản lý và không muốn giới hạn tổng quy mô Job. Chưa có dữ liệu thực/máy đích; dùng fixture 200 Track × 10.000 frame và cấu hình lớn 2.000 Track × 100.000 frame, khoảng 20% ô có kết quả QC; Track thứ ba bắt đầu từ frame 5 để thử ô không tồn tại. Kết luận chỉ áp dụng tải giả định này, không khẳng định mọi quy mô/mật độ đều đạt.
- Ngưỡng đã đặt trước: render vùng ≤ 1.000 ms; mở/commit editor ≤ 150 ms; JS heap ≤ 150 MiB. Mỗi cấu hình đo 3 mẫu, chạy lại toàn suite 3 lần sau sửa focus: 9 mẫu/cấu hình, tổng 36.
- `performance.now()` trong browser bao quanh thao tác đổi cửa sổ và chờ ô đầu focus; mở editor bao gồm focus/Enter/chờ checkbox; commit gồm Enter/chờ text đổi. Có overhead Playwright, không phải profile riêng của React hoặc cold navigation/download bundle. Đo heap bằng CDP `Runtime.getHeapUsage`, không ép GC; heap chịu ảnh hưởng thứ tự và lịch GC, không phải RSS. DOM đếm mọi phần tử trong `.matrix-grid`; byte là JSON UTF-8 của vùng fixture, chưa phải network/DB payload thật.

| Tổng Track × frame giả lập | Frame/cửa sổ | Render max (ms) | Mở max (ms) | Commit max (ms) | Heap max (MiB) | DOM | Kết quả thưa / byte |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 200 × 10.000 | 100 | 104,3 | 51,0 | 11,7 | 39,03 | 476 | 984 / 92.578 |
| 200 × 10.000 | 200 | 93,4 | 52,6 | 18,5 | 56,16 | 476 | 1.984 / 182.129 |
| 2.000 × 100.000 | 100 | 100,8 | 49,9 | 10,0 | 72,77 | 476 | 984 / 92.578 |
| 2.000 × 100.000 | 200 | 99,1 | 46,9 | 11,2 | 72,24 | 476 | 1.984 / 182.129 |

Cùng cửa sổ/trang có DOM và payload bằng nhau khi tăng tổng Job; tăng cửa sổ gần gấp đôi kết quả thưa/payload, không tạo toàn bộ video rồi giấu DOM. Đây là bằng chứng fixture/windowing, không phải bằng chứng đã tối ưu query PostgreSQL. Chọn 100 frame mặc định để giảm payload/dữ liệu chuyển vào grid; 200 frame là tùy chọn khi cần nhiều ngữ cảnh, 50 Track/trang, tối đa 2 MiB và 10.000 kết quả ô. Cache chỉnh sửa thử tăng theo số ô đã sửa trong phiên; M12 phải thay bằng lưu có revision và cache hữu hạn theo vùng.

### Kịch bản editor và lỗi đã xử lý

- Enter/F2 mở; ↑/↓ chọn mục, Space chọn/bỏ mã; Enter commit, Escape hủy, focus trả về ô. Tab/Shift+Tab commit rồi chuyển ô. Lựa chọn nháp không sửa giá trị nguồn cho tới commit; mở lại giữ đúng mã.
- Dùng `suppressKeyboardEvent` khi editing để native grid không đóng popup trước handler React. Sau đóng popup, trả focus ở animation frame kế tiếp và không giành focus nếu editor khác đã mở. Nút không lỗi giữ/trả focus về checkbox đầu; kiểm chứng thao tác liên tiếp qua 3 lượt production.
- Blur ra ngoài popup commit theo AG Grid. Muốn bỏ bản nháp trước khi đổi vùng phải Escape; callback đổi vùng hủy editor còn mở rồi render vùng mới. Thông báo UI đã làm rõ focus, không khẳng định mọi blur đều cancel.
- Popup viewport nhỏ/zoom được đặt trong viewport với kích thước tính theo zoom, nhãn xuống dòng, grid cuộn riêng. Đã xem ảnh desktop/editor và narrow/zoom do Playwright chụp; ảnh là runtime output trong `test-results/`, không đưa vào Git. Chưa kiểm thử browser zoom thật, screen reader hoặc thiết bị thật.

### Commands, phần giữ/gỡ và bàn giao

- `MATRIX_PROTOTYPE=1 MATRIX_PRODUCTION=1 pnpm test:e2e --repeat-each=3`: **21 passed, 3 skipped**; ba bài đo narrow bỏ qua có chủ đích vì phép đo cố định desktop. Gồm foundation, editor/scroll/focus, giao diện và 36 mẫu tải. Các lần điều tra trước có lỗi focus/commit; số đo nghiệm thu là lần chạy thành công sau sửa, không dùng kết quả thất bại để đánh dấu đạt.
- `MATRIX_PROTOTYPE=1 PLAYWRIGHT_BASE_URL=http://127.0.0.1:3108 pnpm test:e2e --grep 'keyboard draft|Vietnamese'`: **4 passed** trên dev source cuối sau làm rõ thông báo chuyển vùng; không dùng số đo dev để nghiệm thu hiệu năng.
- `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3109 pnpm test:e2e`: **2 passed, 6 skipped** trên dev server source hiện tại do agent khởi chạy riêng; bộ prototype chỉ bật qua harness. Không dùng Docker đang chiếm cổng 3000 để xác minh source.
- `pnpm lint`, `pnpm test`: đạt; **2 test files, 7 unit tests**. `pnpm typecheck`, `pnpm build`: đạt sau khi gỡ adapter và type output dev; production build cuối chỉ có `/` và `/_not-found`. M08 không đổi DB nên không chạy DB integration.
- Gặp stale `.next/dev/types` tham chiếu route đã gỡ khi typecheck/build sau dev thử; harness đã dọn type output của chính lần dev thử khi kết thúc, Next sinh lại ở lần chạy sau. Không sửa/generated types thủ công hoặc giữ route để che lỗi.
- Giữ `region-contract.ts`, `matrix-types.ts`, `components/` làm cơ sở M12; `prototype/`, test và harness chỉ để tái lập khảo sát. Không có `src/app/matrix-prototype/` trong bàn giao. Harness tạo adapter bằng exclusive write, không ghi đè file có sẵn; SIGTERM/SIGINT/finally gỡ route. Không chạy song song các Next dev/build trong cùng checkout; SIGKILL/mất điện cần kiểm tra adapter còn sót trước khi gỡ.
- M12 cần dữ liệu thật, DB test/EXPLAIN, authorization theo M07, validate mã thuộc danh mục, revision/idempotency, Fixed/kiểm tra lại và persistence. Không tự chốt các phần này trong M08; xem [contract đọc vùng](../engineering/matrix-region-contract.md).
