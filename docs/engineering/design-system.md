# FrameRelay design system

Áp dụng cho giao diện ứng dụng, không phải landing page. Đã tra skill `ui-ux-pro-max` với `collaboration workspace dense`; chỉ dùng hướng enterprise nhẹ, focus rõ và spacing đều. Không dùng bố cục landing, CTA marketing hoặc font CDN mà kết quả gợi ý.

- Màu semantic: nền `#f7f8fa`, surface trắng, text `#172c39`, text phụ `#566773`, primary xanh rêu `#174d45` với chữ trắng, focus `#28796c`, border `#dce3e5`. Tokens tại `src/app/globals.css` là nguồn triển khai.
- Font Be Vietnam Pro 400/600 có Latin và Vietnamese, đóng gói qua `@fontsource`; icon Lucide SVG local.
- Spacing 4/8px; panel 20–34px; sidebar desktop, header gọn ở màn hình nhỏ; content linh hoạt, không scroll ngang toàn trang.
- Heading 26–36px; nội dung 12–16px; nhãn phụ 10–11px. Không dùng màu làm dấu hiệu trạng thái duy nhất.
- Focus 3px; có skip link tới main; control chính tối thiểu 44px. Tôn trọng reduced motion và không chuyển động trang trí.
- Có loading, error kèm retry và empty state thật. Dashboard tổng quan được người dùng duyệt dùng fixture minh họa có nhãn rõ, tách khỏi dữ liệu thật. Không hiển thị số liệu giả dưới dạng dữ liệu thật, nút chức năng chưa triển khai hoặc nhãn realtime khi chưa kết nối.
- Matrix sau này chỉ cuộn ngang trong vùng bảng; kiểm tra keyboard/editor với dữ liệu gần thực tế trước triển khai toàn bộ.

Kiểm tra desktop, 375–390px, zoom 200%, tiếng Việt/chữ dài, keyboard, local assets và hydration bằng browser smoke. Chưa cung cấp bộ chuyển dark mode trong foundation.

## QC Matrix — quy tắc đã kiểm tra kỹ thuật

- Grid có vùng cuộn ngang/dọc riêng, ID hàng theo Track và ID cột theo frame; không làm tràn ngang trang. Danh mục mã lỗi truyền bằng dữ liệu vào custom editor Community; không dùng Enterprise range selection hoặc rich select.
- Enter/F2 mở editor; ↑/↓ di chuyển qua mã/nút không lỗi, Space chọn/bỏ; Enter commit, Escape hủy nháp và trả focus về ô; Tab/Shift+Tab commit rồi sang ô. Grid phải nhường xử lý phím cho editor. Bản nháp khác dữ liệu đã commit; mở lại và cuộn phải giữ dữ liệu đã commit.
- Trạng thái bằng chữ/ký hiệu: `— Không tồn tại`, `○ Chưa QC`, `✓ Không lỗi`, `! P, T`. Không suy diễn thiếu kết quả là đã QC; phạm vi tồn tại lấy từ ranges. Chưa cung cấp workflow Fixed hoặc quyền sửa ô thật.
- Nhãn tiếng Việt dài được xuống dòng trong editor; viewport nhỏ hoặc CSS zoom > 1 dùng popup cố định trong viewport, tính kích thước theo zoom để giữ control/focus nhìn thấy được. Desktop thông thường popup bám ô. Đã kiểm tra 1440px, 375px, 390px (keyboard) và CSS zoom 200%; đây chưa thay kiểm tra browser zoom/thiết bị thật khi tích hợp M12.
- Có loading, error/retry, empty mô phỏng trong prototype. Blur ra ngoài popup commit theo AG Grid; Escape hủy trước khi chuyển vùng nếu cần. Thay vùng đóng editor còn mở và focus ô đầu khi grid sẵn sàng; dữ liệu đã commit trong phiên bộ nhớ vẫn giữ khi quay lại vùng, refresh xóa. Fixture không được dùng trên route sản phẩm.
- M12 dùng [contract đọc vùng](matrix-region-contract.md): mặc định 100 frame, tối đa 200 frame và 50 Track/lần tải. Không áp giới hạn tổng Track/frame của Job từ giới hạn UI. Việc đọc DB, kiểm tra quyền và lưu/revision phải được bổ sung khi tích hợp thật.
