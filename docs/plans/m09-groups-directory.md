# Cải tiến danh sách và tạo nhóm

Ngày: 2026-11-09. Phạm vi bổ sung cho M09 theo yêu cầu người dùng; tuân thủ [kiến trúc](../ARCHITECTURE.md).

- Danh sách `/groups` dùng thẻ responsive, hiển thị tên, người tạo, ngày tạo, tối đa bốn tên thành viên kèm avatar chữ cái và số thành viên/Annotator/QC từ DB thật. Giữ query giới hạn theo membership hiện tại; không tải email thành viên xuống danh sách.
- Thay form bên cạnh bằng nút mở Dialog Base UI. Nhập tên, chọn nhiều tài khoản cho Annotator và QC bằng Combobox có tìm email; không nhận email tự do hoặc tạo tài khoản mới. Email đã chọn ở danh sách này bị vô hiệu hóa ở danh sách kia; email owner được cập nhật vai trò tương ứng ngay trên membership owner.
- API tạo nhóm tiếp tục nhận payload cũ chỉ có tên. Payload mở rộng có hai mảng email, tối đa 50 mục mỗi role. Chuẩn hóa, gộp trùng, xác minh tài khoản có sẵn rồi ghi nhóm, membership và catalog lỗi trong một transaction. Email không tồn tại trả lỗi, không lưu nhóm dở dang. Không thêm bảng/migration hoặc dịch vụ mời qua email.
- Dùng React Hook Form/Zod, TanStack Query, theme hiện tại và primitive shadcn đã cài. Dialog giữ lỗi/dữ liệu khi thất bại, ngăn đóng khi đang lưu, có nút hủy và hỗ trợ bàn phím.

## Điều chỉnh theo phản hồi

- Card gọn, header tên/icon cùng hàng, vai trò của người xem riêng, số đếm nhỏ và danh sách tên thành viên có giới hạn; bỏ nhãn trang trí “Nhóm cộng tác”. Không thêm dữ liệu Job ngoài ranh giới feature.
- `GET /api/groups/member-options` yêu cầu session, trả ID/tên/email của tất cả tài khoản đã đăng ký theo yêu cầu người dùng. Mở dropdown là hiển thị danh sách; tìm kiếm chỉ lọc tên/email trong bộ nhớ. Hai ô dùng cùng query TanStack để tránh tải trùng.
- Hai multi-select độc lập, có loading/error/retry/empty, chip bỏ lựa chọn và hỗ trợ bàn phím. Không có kết quả thì thông báo chưa hỗ trợ thêm tài khoản mới; không tạo lựa chọn từ email gõ tay.

UI dùng `shared/components/molecules/multi-select.tsx` với props thuần; logic tài khoản giữ tại groups. Form ghép Controller/RHF, Zod và Field/FieldLabel/FieldDescription/FieldError/Input có sẵn.

## Kiểm chứng

Lint, typecheck, unit, build; integration trên DB test riêng cho role loại trừ nhau, owner nhận vai trò nghiệp vụ, số đếm, rollback và tách nhóm. E2E source hiện tại trên desktop/mobile cho dialog, validation, hủy/Escape, tạo có thành viên, metadata và refresh. Cập nhật helper tạo nhóm của các journeys hiện hữu.

## Trạng thái kiểm chứng

Lint, typecheck, 20 unit tests, production build và 10 integration tests đã đạt trước đợt tinh chỉnh chiều cao/autofill cuối. Lượt E2E cuối đã dừng theo yêu cầu người dùng giảm kiểm thử; 2 foundation tests đạt, hành trình nhóm bị ngắt và các bài còn lại chưa chạy. Không coi E2E là đã nghiệm thu.

Ô multi-select thu gọn về chiều cao tối thiểu 32px theo phản hồi tiếp theo; input tìm kiếm dùng `type=search`, `autocomplete=off`, tắt sửa chính tả/tự viết hoa.

## Tinh chỉnh vai trò và mục đã chọn

Theo phản hồi mới, tạo nhóm/thêm thành viên/đổi vai trò đều từ chối một tài khoản kiêm Annotator và QC. Dropdown giữ mục đã chọn ở vai trò kia nhưng vô hiệu hóa và ghi rõ lý do. Selected chip dùng tên thay email, cao 24px, có nút bỏ và tooltip email; vùng chip cuộn ngang và dòng tìm kiếm nằm cùng một hàng, giữ chiều cao gọn. UI thuần tiếp tục ở shared, mapping tên/email và exclusion nằm trong groups.

Đợt cuối kiểm tra lint, typecheck và unit schema tập trung; không chạy lại build/integration/browser theo yêu cầu giảm kiểm thử. Tests integration/E2E đã được cập nhật theo quy tắc mới nhưng chưa chạy lại.

Nút bỏ chip và mở dropdown có style kích thước cục bộ 20px để ghi đè quy tắc global ép `button` tối thiểu 44px/padding 18px. Root giữ tối thiểu 32px, chip 24px; placeholder khi có lựa chọn là “Tìm…”, mô tả rút gọn thành số thành viên đã chọn trên giới hạn.

Theo phản hồi cuối, ô chọn cao tối thiểu 40px, chip một dòng cuộn ngang. Bỏ input tìm kiếm khỏi dòng chip và dùng nút `+` 28px có Tooltip “Thêm Annotator/QC”; tìm kiếm chuyển vào dropdown và được focus khi mở. Tên chip có Tooltip đầy đủ tên/email.

Tinh chỉnh cuối theo ảnh: tăng root từ 40px lên 44px, bo góc ngoài 8px và chip/nút 4px theo phản hồi; khi trống hiện placeholder theo vai trò “Chọn Annotator…” hoặc “Chọn QC…”.

Dropdown dùng shadow nhẹ và viền mờ, ô tìm kiếm có icon/nền nhạt thay viền focus đậm; hàng thành viên có avatar chữ cái, nền hover/selected và email nhỏ hơn. Giữ focus indicator nhẹ trên khối tìm kiếm.

Giữ thứ tự tài khoản trong dropdown. Nhãn “Đã chọn làm …” đặt bên phải tên/email, kèm nút “Chuyển sang Annotator/QC” để bỏ lựa chọn ở vai trò kia và chọn vào vai trò hiện tại trong một thao tác. Không chuyển nếu danh sách đích đã đủ 50 người.

Cụm trạng thái bên phải rút gọn thành badge vai trò và nút icon chuyển vai trò 28px có Tooltip/aria-label đầy đủ; bỏ border nút để bớt nhiễu. Hàng giữ tên/email rõ nét thay vì làm mờ cả khối, avatar chữ cái tròn và khoảng cách đều.

## Tách logic UI nhóm — 2026-11-09

- API hooks trong `groups/hooks/use-group-mutations.ts` sở hữu request, Zod response, cache và điều hướng; giữ query hooks hiện hữu.
- Hooks `use-create-group`, `use-create-group-dialog`, `use-add-member-form`, `use-member-row` và `use-member-picker` quản lý form, draft vai trò, lọc tài khoản, chuyển vai trò và sự kiện tương tác. TSX ghép UI/props và hiển thị trạng thái.
- Bỏ `components/groups.css`, chuyển styles card và các class layout/form cũ tại components nhóm sang Tailwind. Không sửa backend, schema hoặc dependencies.
- Kiểm chứng: lint, typecheck, unit, build và E2E mặc định; auth journeys cần DB test riêng và không được xem là đã kiểm chứng từ E2E mặc định.

Kết quả đợt tách hook: `pnpm lint`, `pnpm typecheck`, 23 unit tests và `pnpm build` đạt. E2E mặc định đạt 4 bài foundation desktop/narrow trên standalone production build vừa tạo tại cổng 3111 (`PLAYWRIGHT_BASE_URL`); 18 bài auth/prototype skip theo cấu hình. Dev server hiện hữu tại cổng 3000 chặn harness mở Next dev mới, nên dùng build riêng và dừng server kiểm thử sau khi chạy. Chưa chạy lại auth/groups journeys hoặc DB integration trong đợt refactor UI này.
