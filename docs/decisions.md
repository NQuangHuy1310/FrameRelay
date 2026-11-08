# Quyết định kỹ thuật và nghiệp vụ

## Đã chốt trong setup

- Một ứng dụng tại root, pnpm 12.4.1; Node 24.21.0 LTS; Next.js 16.4.5 App Router, React/React DOM 19.3.0. Dependencies trực tiếp khóa exact trong package.json và pnpm-lock.yaml.
- Docker Node `24.21.0-alpine`, PostgreSQL `17.6-alpine`; PostgreSQL 17 được chọn cho cấu trúc volume ổn định `/var/lib/postgresql/data`.
- Giữ nguyên stack và local-only deployment. Không cloud, Redis, WebSocket hoặc ORM khác.
- Tài liệu sản phẩm/kế hoạch ở `docs/`; mẫu Stitch ở `design/` với tên chức năng; không đưa HTML tham khảo có CDN vào app runtime.
- Dùng native collaboration runtime; gọi thử QA/doc agent thành công (xem docs/agents/README.md). Markdown không tự đăng ký agent.
- Schema hiện chỉ có `infrastructure_checks`, migration Drizzle versioned. Auth dependency được cài, chưa có route/session giả. Auth/Postgres skills cài khi bắt đầu nghiệp vụ tương ứng.
- Migration chạy one-shot service và hoàn tất trước app; chỉ app publish localhost mặc định. DB test dùng project Compose, database và storage riêng.

## Tổ chức mã nguồn sau setup

- Dùng feature-based với chiều phụ thuộc app → features → shared. Bản đồ hiện tại và ranh giới tại [ARCHITECTURE.md](ARCHITECTURE.md); tiến độ tại [ROADMAP.md](ROADMAP.md).
- Auth, domain schemas/services/repositories thuộc feature sở hữu; shared chỉ chứa hạ tầng và UI dùng chung. Không tạo trước features rỗng.

## Tổ chức tài liệu — đã chốt 2026-11-09

- Bối cảnh: yêu cầu, hướng dẫn kỹ thuật và hồ sơ setup nằm chung cấp đầu, thiếu chỉ mục và nơi cập nhật thống nhất.
- Lựa chọn: phân nhóm `product/`, `engineering/`, `agents/`, `plans/`, `archive/`; giữ architecture, roadmap và decision log ở cấp đầu. [Chỉ mục tài liệu](README.md) sở hữu quy tắc tổ chức và điều hướng.
- Tác động: cập nhật đường dẫn tham chiếu trong repository; hồ sơ setup giữ nguyên ý nghĩa lịch sử, milestone plans giữ trong `plans/`. Không đổi stack hoặc quyết định nghiệp vụ.

## Chưa chốt — chặn phần nghiệp vụ liên quan

1. Ai sửa mã lỗi/trạng thái? Fixed có cần QC xác nhận lại?
2. Frame bắt đầu từ đâu, range đóng hai đầu thế nào, xử lý các khoảng không liên tục và range/submission chồng lặp? Khi gửi lại cùng vùng, lần gửi nào là công việc cần xử lý?
3. Assignment khi thành viên rời nhóm hoặc thay role?
4. Ngưỡng nhắc dùng OR/AND, đếm frame trùng thế nào?
5. Tên đối tượng giao diện là Task, Job hay Video?

Không tự mặc định các câu trả lời này trong schema/service. Scaffold không bị chặn bởi chúng.
