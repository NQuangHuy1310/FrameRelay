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

Gọi bằng tên `ui-ux-pro-max` khi thiết kế hoặc review UI. Chỉ áp dụng cho công việc giao diện; stack tham chiếu là Next.js, React, Tailwind và shadcn/ui theo [stack](../engineering/technology-stack.md).

Từ root dự án, có thể kiểm tra trực tiếp:

```bash
python3 .agents/skills/ui-ux-pro-max/scripts/search.py "keyboard focus modal" --domain ux -n 1
python3 .agents/skills/ui-ux-pro-max/scripts/search.py "form validation" --stack shadcn -n 1
python3 .agents/skills/ui-ux-pro-max/scripts/search.py "server client components" --stack nextjs -n 1
```

Cả ba lệnh đã chạy thành công và trả kết quả đúng domain/stack. Python 3 là đủ, không cần cài thêm Python packages.

Stitch chỉ là nguồn tham khảo tùy chọn. Thiết kế mới ưu tiên workflow FrameRelay, tính dễ đọc của Matrix, bàn phím và trạng thái rõ ràng. Gợi ý từ skill không thay thế yêu cầu sản phẩm; không tự thêm chart, animation library hoặc dependency ngoài stack.

## Bộ mục tiêu sau rà soát

Chỉ giữ 4 skills trong bộ mục tiêu; hiện đã cài 2 skills là `ui-ux-pro-max` và `vercel-react-best-practices`.

| Skill | Trạng thái | Thời điểm |
| --- | --- | --- |
| `ui-ux-pro-max` | Đã cài | UI/UX và design system |
| `vercel-react-best-practices` | Đã cài | Next.js foundation |
| `better-auth-best-practices` | Cần cài; đang bị chặn bởi mạng | Auth/session đã có, dùng khi sửa hoặc review auth |
| `supabase-postgres-best-practices` | Cần cài; đang bị chặn bởi mạng | Schema/query/transaction đã có, dùng khi sửa hoặc review DB |

Bỏ khỏi đợt setup: `frontend-design`, `web-design-guidelines` vì trùng nhu cầu thiết kế/review đã có. Hoãn `shadcn`, `vercel-composition-patterns`, skills Next.js/Drizzle bổ sung đến khi có khoảng trống cụ thể. Không cài `websocket-engineer` trong kiến trúc SSE hiện tại.

Chưa viết các skills `framerelay-*`; dùng AGENTS.md và tài liệu design/backend/realtime/testing để giữ một nguồn quy tắc. Các tài liệu này được viết theo tiến độ triển khai.

Xem giai đoạn 3 trong [kế hoạch setup lịch sử](../archive/setup/Development-Setup-Plan.md) để biết đánh giá chi tiết. Đợt setup đã bổ sung React skill theo mốc Next.js. Khi cập nhật bản đã cài, chọn revision cụ thể, giữ điều chỉnh đường dẫn và chạy lại các smoke checks phía trên.

## React skill — đã cài trong setup

- Nguồn: https://github.com/vercel-labs/agent-skills/tree/1a2c79d4e6c4a2283dc2c614b6538cbe1ed5ca62/skills/react-best-practices
- Revision: `1a2c79d4e6c4a2283dc2c614b6538cbe1ed5ca62`.
- Thư mục: `.agents/skills/vercel-react-best-practices/`, cài project-local bằng helper `skill-installer`.
- Smoke: đọc SKILL.md, xác nhận rules/ và AGENTS.md có nội dung; áp dụng server shell, client provider nhỏ, QueryClient theo instance và tránh đưa AG Grid vào bundle trang đầu.
- Giữ TanStack Query thay vì ví dụ SWR; không tự thêm dependencies theo ví dụ skill.
- Skill có thể được tự động phát hiện từ lượt tiếp theo; trong setup hiện tại đã đọc trực tiếp.
- Trạng thái hoãn trong hồ sơ setup là lịch sử. Hiện mã nguồn đã có auth/session và schema nghiệp vụ; xem bước cài bổ sung bên dưới.


## Cài bổ sung Better Auth và Postgres

Yêu cầu cài thêm đã được xác nhận ngày 2026-11-09. Nguồn chính thức:

- [Better Auth](https://github.com/better-auth/skills/tree/main/better-auth/best-practices), tên cài `better-auth-best-practices`.
- [Postgres](https://github.com/supabase/agent-skills/tree/main/skills/supabase-postgres-best-practices), tên cài `supabase-postgres-best-practices`.

Đã thử helper `skill-installer` với `--dest .agents/skills --method download` cho cả hai nguồn, nhưng tải HTTPS thất bại vì chuỗi chứng chỉ. Chẩn đoán kết nối cho thấy gateway Vingroup yêu cầu xác thực (`VG-AuthenticationRequired`). Chưa tải được revision hoặc archive; chưa tạo thư mục skill, không đánh dấu đã cài.

Sau khi mạng cho phép truy cập GitHub:

1. Dùng `git ls-remote https://github.com/better-auth/skills.git HEAD` và tương tự với `https://github.com/supabase/agent-skills.git` để chọn SHA cụ thể.
2. Dùng helper `scripts/install-skill-from-github.py` của skill `skill-installer` đang có trong runtime, thêm `--ref <SHA> --dest .agents/skills --method download`. Better Auth dùng `--repo better-auth/skills --path better-auth/best-practices --name better-auth-best-practices`; Postgres dùng `--repo supabase/agent-skills --path skills/supabase-postgres-best-practices`.
3. Đọc đầy đủ SKILL.md, kiểm tra mọi references nội bộ; ghi source/revision và SHA-256 trong `installation.json` theo các skills hiện có. Đọc rules liên quan session/adapter và index/locking/connection để smoke review code hiện tại.
4. Cập nhật registry và nghiệm thu [M19](../plans/m19-agent-skills-setup.md). Skill mới có thể được phát hiện từ lượt tiếp theo.

Giữ nội dung upstream. Khi áp dụng, quy tắc FrameRelay ưu tiên: dùng pnpm; giữ auth/schema trong feature, validated server env, PostgreSQL local và Drizzle SQL migrations. Không chạy `drizzle-kit push`, tự thêm Redis/Supabase services/RLS hoặc thay cơ chế membership theo ví dụ skill.
