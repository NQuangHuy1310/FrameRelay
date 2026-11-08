# FrameRelay — Skills

## Đã cài riêng cho dự án

- Skill: `ui-ux-pro-max` (repository: `ui-ux-pro-max-skill`).
- Nguồn: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- Revision: `4f2dbb67e64969a9a30ab00742f2d55d66ddec2b`.
- Thư mục: `.agents/skills/ui-ux-pro-max/`.
- Phạm vi: chỉ FrameRelay; không cài global hoặc thay đổi skills của dự án khác.
- Gồm SKILL.md, scripts Python, dữ liệu tra cứu, references và LICENSE upstream.
- Điều chỉnh cục bộ: thay đường dẫn Claude plugin trong SKILL.md bằng `${PROJECT_ROOT}/.agents/skills/ui-ux-pro-max`. Đặt PROJECT_ROOT là đường dẫn tuyệt đối của workspace khi dùng các ví dụ trong skill.
- Chi tiết nguồn, thay đổi và checksums: `installation.json` trong thư mục skill.

## Sử dụng

Skill khả dụng để được nạp từ lượt tiếp theo. Gọi bằng tên `ui-ux-pro-max` khi thiết kế hoặc review UI. Chỉ áp dụng cho công việc giao diện; stack tham chiếu là Next.js, React, Tailwind và shadcn/ui theo Technology-Stack.md.

Từ root dự án, có thể kiểm tra trực tiếp:

```bash
python3 .agents/skills/ui-ux-pro-max/scripts/search.py "keyboard focus modal" --domain ux -n 1
python3 .agents/skills/ui-ux-pro-max/scripts/search.py "form validation" --stack shadcn -n 1
python3 .agents/skills/ui-ux-pro-max/scripts/search.py "server client components" --stack nextjs -n 1
```

Cả ba lệnh đã chạy thành công và trả kết quả đúng domain/stack. Python 3 là đủ, không cần cài thêm Python packages.

Stitch chỉ là nguồn tham khảo tùy chọn. Thiết kế mới ưu tiên workflow FrameRelay, tính dễ đọc của Matrix, bàn phím và trạng thái rõ ràng. Gợi ý từ skill không thay thế yêu cầu sản phẩm; không tự thêm chart, animation library hoặc dependency ngoài stack.

## Bộ mục tiêu sau rà soát

Chỉ giữ 4 skills trong bộ mục tiêu; hiện đã cài 1 skill là `ui-ux-pro-max`.

| Skill | Trạng thái | Thời điểm |
| --- | --- | --- |
| `ui-ux-pro-max` | Đã cài | UI/UX và design system |
| `vercel-react-best-practices` | Nên cài, chưa cài | Khi bắt đầu Next.js |
| `better-auth-best-practices` | Nên cài, chưa cài | Khi tích hợp auth/session |
| `supabase-postgres-best-practices` | Nên cài, chưa cài | Khi thiết kế database |

Bỏ khỏi đợt setup: `frontend-design`, `web-design-guidelines` vì trùng nhu cầu thiết kế/review đã có. Hoãn `shadcn`, `vercel-composition-patterns`, skills Next.js/Drizzle bổ sung đến khi có khoảng trống cụ thể. Không cài `websocket-engineer` trong kiến trúc SSE hiện tại.

Chưa viết các skills `framerelay-*`; dùng AGENTS.md và tài liệu design/backend/realtime/testing để giữ một nguồn quy tắc. Các tài liệu này được viết theo tiến độ triển khai.

Xem giai đoạn 3 trong Development-Setup-Plan.md để biết đánh giá chi tiết. Lượt rà soát này không cài/gỡ skills. Khi cập nhật bản đã cài, chọn revision cụ thể, giữ điều chỉnh đường dẫn và chạy lại các smoke checks phía trên.
