# FrameRelay design system

Áp dụng cho giao diện ứng dụng, không phải landing page. Đã tra skill `ui-ux-pro-max` với `collaboration workspace dense`; chỉ dùng hướng enterprise nhẹ, focus rõ và spacing đều. Không dùng bố cục landing, CTA marketing hoặc font CDN mà kết quả gợi ý.

- Màu semantic: nền `#f7f8fa`, surface trắng, text `#172c39`, text phụ `#566773`, primary xanh rêu `#174d45` với chữ trắng, focus `#28796c`, border `#dce3e5`. Tokens tại `src/app/globals.css` là nguồn triển khai.
- Font Be Vietnam Pro 400/600 có Latin và Vietnamese, đóng gói qua `@fontsource`; icon Lucide SVG local.
- Spacing 4/8px; panel 20–34px; sidebar desktop, header gọn ở màn hình nhỏ; content linh hoạt, không scroll ngang toàn trang.
- Heading 26–36px; nội dung 12–16px; nhãn phụ 10–11px. Không dùng màu làm dấu hiệu trạng thái duy nhất.
- Focus 3px; có skip link tới main; control chính tối thiểu 44px. Tôn trọng reduced motion và không chuyển động trang trí.
- Có loading, error kèm retry và empty state thật. Không có số liệu/project/user giả, nút chức năng chưa triển khai hoặc nhãn realtime khi chưa kết nối.
- Matrix sau này chỉ cuộn ngang trong vùng bảng; kiểm tra keyboard/editor với dữ liệu gần thực tế trước triển khai toàn bộ.

Kiểm tra desktop, 375–390px, zoom 200%, tiếng Việt/chữ dài, keyboard, local assets và hydration bằng browser smoke. Chưa cung cấp bộ chuyển dark mode trong foundation.
