# FrameRelay — Technology Stack

> **Phiên bản tài liệu:** v0.1  
> **Ngày cập nhật:** 08/11/2026  
> **Trạng thái:** Nền tảng đã thiết lập; xem [báo cáo setup](../archive/setup/setup-report.md). Các tính năng MVP chưa triển khai.
> **Tài liệu yêu cầu:** [Yêu cầu MVP](../product/mvp-requirements.md)

Tài liệu này mô tả lựa chọn công nghệ và định hướng tích hợp cho MVP. Các phần auth, nghiệp vụ và SSE bên dưới là thiết kế cần triển khai; hiện trạng có bằng chứng từ code nằm trong [kiến trúc](../ARCHITECTURE.md).

## Làm rõ phạm vi nghiệp vụ — 2026-11-09

[Yêu cầu hiện hành](../product/mvp-requirements.md) xác định Group → Job, mỗi Job có một Annotator và một QC; sau sửa bắt buộc QC kiểm tra lại và có log. Các ví dụ project/work item, chọn QC từng submission và project override bên dưới phản ánh định hướng v0.1, cần đối chiếu decision log trước khi triển khai; không dùng chúng để tạo tầng Project hoặc tự chọn QC khác ở mỗi lượt. Lời nhắc và cấu hình defaults/override đã được người dùng đồng ý hoãn khỏi MVP; range đóng hai đầu, không gửi trùng phần đang chờ QC, người tạo nhóm thêm thành viên/tạo Job/gán cặp. Stack và transport giữ nguyên.

## 1. Mục tiêu và phạm vi

FrameRelay là ứng dụng phối hợp Annotation–QC, quản lý tiến độ, submission, lỗi theo Track ID × Frame và thông báo realtime. Việc Annotation vẫn thực hiện bằng công cụ bên ngoài.

Phiên bản đầu chạy **local bằng Docker Compose**, lưu toàn bộ dữ liệu trên máy chạy Docker. Không yêu cầu dịch vụ cloud để vận hành ứng dụng.

Các ưu tiên:

- Dùng Next.js và shadcn/ui để phát triển giao diện thuận tiện.
- Gộp giao diện và backend vào một dự án, giảm số thành phần cần vận hành.
- Lưu dữ liệu bền vững, hỗ trợ nhiều tài khoản và cập nhật đồng thời.
- Giữ stack đủ gọn cho MVP, có thể mở rộng khi có nhu cầu thực tế.

Tài liệu này mô tả lựa chọn công nghệ; không bổ sung workflow hoặc quyền hạn chưa được chốt trong yêu cầu MVP.

## 2. Stack lựa chọn cho MVP

| Thành phần | Công nghệ/thư viện | Vai trò |
| --- | --- | --- |
| Framework | Next.js App Router + React | Giao diện, xử lý phía server và API trong cùng dự án |
| Ngôn ngữ | TypeScript | Kiểu dữ liệu dùng xuyên suốt frontend và backend |
| Styling | Tailwind CSS | Style và theme của ứng dụng |
| UI components | shadcn/ui | Điều hướng, form, dialog, trạng thái và cấu hình |
| QC Matrix | AG Grid Community | Bảng Track ID × Frame, virtualization và chỉnh sửa ô |
| Database | PostgreSQL | Lưu dữ liệu nghiệp vụ và dữ liệu xác thực |
| ORM và driver | Drizzle ORM + `pg` | Schema TypeScript, truy vấn và transaction |
| Migration | Drizzle Kit | Sinh và chạy migration SQL được quản lý trong Git |
| Authentication | Better Auth + Drizzle adapter | Tài khoản email/password và session local |
| Form | React Hook Form | Quản lý form, danh sách Track và frame ranges |
| Validation | Zod | Kiểm tra dữ liệu đầu vào ở client và server |
| Client data | TanStack Query | Cache, tải lại dữ liệu, xử lý mutation cho Inbox/Matrix |
| Realtime | SSE + PostgreSQL LISTEN/NOTIFY | Đẩy thông báo nghiệp vụ đến trình duyệt |
| Đóng gói | Docker + Docker Compose | Chạy ứng dụng và database local |
| Kiểm thử | Vitest + Playwright | Quy tắc nghiệp vụ và các luồng sử dụng chính |

**Quy ước version:** `v0.1` là phiên bản của tài liệu, không phải phiên bản package. Phiên bản cụ thể của Next.js, React, Node.js, PostgreSQL và các thư viện sẽ được chọn theo mức tương thích khi khởi tạo dự án, sau đó khóa bằng lockfile và Docker image tag cụ thể. Không dùng image tag `latest` trong cấu hình vận hành được bàn giao.

## 3. Kiến trúc local

```text
Trình duyệt: http://localhost:3000
                 |
                 v
        Next.js container (app)
        - UI và API
        - Authentication / authorization
        - Nghiệp vụ và SSE endpoint
                 |
                 v
        PostgreSQL container (db)
                 |
                 v
        Docker named volume (dữ liệu)
```

Hai service chạy thường trực là `app` và `db`. Migration chạy bằng tác vụ một lần sau khi database sẵn sàng và trước khi ứng dụng nhận yêu cầu; không cần container migration chạy thường trực.

- Backend kết nối database qua mạng nội bộ Compose bằng hostname service `db`.
- Chỉ publish cổng ứng dụng trên localhost ở cấu hình ban đầu; không cần publish cổng database.
- Dùng healthcheck cho database và cấu hình thứ tự khởi động phù hợp.
- Biến môi trường được khai báo bằng `.env`; cung cấp `.env.example` không chứa secret.
- Chưa cần reverse proxy, Redis, message broker hoặc backend service riêng.

Phạm vi hiện tại là truy cập trên máy chạy Docker. Nếu cần các máy khác cùng truy cập qua LAN, phải điều chỉnh địa chỉ bind, URL ứng dụng và cấu hình session tương ứng.

## 4. Tổ chức Next.js và truy cập dữ liệu

- **Server Components:** layout và dữ liệu ban đầu cho các trang nhóm/project.
- **Client Components:** Matrix, form tương tác, TanStack Query và nhận SSE.
- **Server Actions:** thao tác nghiệp vụ như tạo submission, gửi feedback, cập nhật cấu hình.
- **Route Handlers:** endpoint đọc dữ liệu theo vùng Matrix, endpoint SSE và endpoint authentication.
- **Service layer phía server:** kiểm tra quyền và thực thi nghiệp vụ, dùng chung giữa các entry point.
- **Drizzle:** chỉ được gọi từ phía server; trình duyệt không kết nối trực tiếp PostgreSQL.

TanStack Query quản lý dữ liệu tương tác phía client. Trạng thái UI đơn giản như ô đang chọn hoặc dialog đang mở dùng React state; chưa bổ sung global state library.

Schema, indexes và SQL migrations được lưu trong repository. Các thao tác ghi liên quan nhiều bảng phải dùng transaction, ví dụ tạo submission + ranges + notification + activity log.

## 5. QC Matrix và giao diện

### 5.1. shadcn/ui

| Khu vực | Components dự kiến |
| --- | --- |
| Điều hướng | Sidebar, Breadcrumb, Tabs |
| Submit to QC | Dialog hoặc Sheet, Field, Input, Combobox |
| Chọn nhiều mã lỗi | Popover, Checkbox, Badge |
| Trạng thái | Badge, Tooltip, Skeleton |
| Cấu hình nhóm/project | Input, Switch, Select |

Multi-select mã lỗi là component ghép từ các thành phần UI, không giả định một Select đơn đã đáp ứng yêu cầu chọn nhiều mã.

### 5.2. AG Grid Community

AG Grid Community được chọn cho Matrix vì hỗ trợ virtualization theo hàng/cột và custom cell editor. Editor mã lỗi có thể dùng shadcn/ui, với phần tích hợp focus/keyboard được kiểm tra khi làm prototype.

- Mỗi hàng biểu diễn một Track; mỗi cột frame biểu diễn một vị trí cần theo dõi.
- Ô hiển thị mã lỗi và trạng thái QC/xử lý theo thiết kế nghiệp vụ.
- Click ô để mở bộ chọn nhiều mã lỗi hoặc thao tác đổi trạng thái được phép.
- Tải dữ liệu theo cửa sổ frame và tập Track phù hợp; không tải toàn bộ video vào bộ nhớ theo mặc định.
- Kích thước cửa sổ ban đầu có thể thử nghiệm ở mức 100–200 frame, sau đó điều chỉnh bằng dữ liệu thực tế.

Virtualization chỉ giảm số phần tử render, không tự giảm dữ liệu tải từ database. Cần thiết kế truy vấn theo vùng Matrix riêng.

**Giới hạn giấy phép:** Community dùng giấy phép MIT. Tính năng kéo chọn vùng nhiều ô theo kiểu spreadsheet của AG Grid thuộc Enterprise; chưa đưa vào phạm vi MVP. Chọn nhiều mã lỗi trong một ô được thực hiện bằng custom editor.

## 6. Database và tính đúng đắn dữ liệu

PostgreSQL lưu các nhóm dữ liệu trong yêu cầu MVP: group, membership, project, work item, track, submission/range, trạng thái ô, mã lỗi, notification và activity. Schema bảng cụ thể sẽ được thiết kế ở bước triển khai.

Các nguyên tắc:

1. Tách trạng thái đã kiểm tra, trạng thái xử lý và danh sách mã lỗi.
2. Không coi ô trống là đã QC và không lỗi.
3. Giữ mã lỗi cũ khi đánh dấu đã sửa; không xóa lỗi để biểu thị Fixed.
4. Lưu mã lỗi dưới dạng dữ liệu riêng có cấu trúc; không dùng chuỗi ghép như `ZTP` làm nguồn dữ liệu chính.
5. Không tạo trước toàn bộ tổ hợp Track × Frame. Có thể lưu thưa các ô đã có trạng thái, đồng thời xác định rõ phạm vi Track/frame hợp lệ.
6. Dùng ràng buộc duy nhất cho ô theo Track và frame trong đúng work item.
7. Kiểm tra frame range hợp lệ, nằm trong giới hạn work item nếu có thông tin này.
8. Dùng revision và cập nhật có điều kiện để phát hiện hai người cùng sửa một ô; không âm thầm ghi đè.
9. Dùng idempotency key/ràng buộc tương ứng để chống tạo submission trùng khi double-click hoặc retry.

Quy ước khoảng đóng, cách xử lý range chồng lặp và submission chồng lặp vẫn cần chốt theo yêu cầu nghiệp vụ trước khi hoàn thiện schema.

## 7. Đăng nhập và phân quyền

Better Auth quản lý tài khoản email/password và session trong PostgreSQL local. Có seed để tạo tài khoản thử nghiệm Annotator/QC.

- Chưa yêu cầu OAuth, magic link hoặc dịch vụ gửi email.
- Quyền nghiệp vụ được kiểm tra ở server cho từng thao tác và truy vấn.
- Role gắn với membership của nhóm, cho phép một thành viên có nhiều role.
- Không dùng việc ẩn nút trên giao diện làm cơ chế bảo vệ dữ liệu.
- SSE phải xác thực session và chỉ trả thông báo người dùng được phép xem.

Quyền sửa mã lỗi/trạng thái ô, quản lý thành viên và xử lý người rời nhóm là các quyết định còn mở; tài liệu này chưa mặc định quyền admin hoặc quy trình duyệt nhiều cấp.

## 8. Realtime và thông báo

Thông báo realtime trong MVP phát sinh khi **Send to QC** và **Send feedback**, không mặc định gửi thông báo cho từng lần sửa ô.

Luồng xử lý dự kiến:

1. Client gửi yêu cầu qua HTTP.
2. Server kiểm tra session, quyền và dữ liệu đầu vào.
3. Trong transaction, lưu dữ liệu nghiệp vụ và bản ghi notification; phát tín hiệu PostgreSQL NOTIFY.
4. Tín hiệu được PostgreSQL chuyển đến listener sau khi transaction commit.
5. Listener phía server chuyển sự kiện đến kết nối SSE của người nhận đã xác thực.
6. Client dùng TanStack Query tải lại các dữ liệu liên quan.

SSE phù hợp vì chỉ cần server đẩy sự kiện xuống trình duyệt; các thao tác từ người dùng vẫn gửi bằng HTTP. Endpoint SSE chạy trên Node.js runtime, có heartbeat, dọn kết nối khi client ngắt và kiểm tra lại session phù hợp.

Listener PostgreSQL dùng kết nối chuyên dụng, có reconnect và được tái sử dụng theo tiến trình server; không tạo một kết nối LISTEN cho mỗi ô hoặc mỗi request thông thường.

**Bảng notification là nguồn dữ liệu bền vững.** LISTEN/NOTIFY và SSE không thay thế hàng đợi lưu bền vững. Khi reload hoặc reconnect, client tải lại thông báo từ database để bù các sự kiện bị bỏ lỡ. Payload tín hiệu chỉ cần chứa ID, còn dữ liệu chi tiết được lấy qua đường truy cập có kiểm tra quyền.

## 9. Lưu trữ và vận hành

- PostgreSQL dùng Docker named volume để giữ dữ liệu qua các lần restart/recreate container.
- Cung cấp thao tác backup bằng `pg_dump` và restore tương ứng; file backup được lưu ngoài container.
- Xóa volume sẽ xóa dữ liệu được lưu trong volume đó. Volume không thay thế backup.
- Log ứng dụng ghi ra stdout/stderr để xem bằng Docker Compose.
- Font, icon và tài nguyên giao diện cần thiết được đóng gói cùng ứng dụng, không tải từ CDN khi sử dụng.
- Sau khi tải dependencies/images và build đầy đủ, ứng dụng cần chạy được khi không có Internet. Lần cài đặt/build đầu có thể cần Internet.

Chưa có upload media trong MVP nên chưa cần object storage hoặc MinIO.

## 10. Kiểm thử và xác nhận stack

**Vitest** dùng cho logic có rủi ro nghiệp vụ: frame ranges, trạng thái ô, kế thừa cấu hình và kiểm tra quyền. Các hành vi phụ thuộc PostgreSQL như transaction, uniqueness và cập nhật revision cần kiểm tra tích hợp với database thử nghiệm riêng.

**Playwright** dùng để xác nhận luồng chính bằng hai session người dùng:

1. Annotator tạo submission gồm Track và frame ranges.
2. QC nhận thông báo và mở đúng phần việc.
3. QC lưu nhiều mã lỗi trên một ô rồi gửi feedback.
4. Annotator nhận feedback và đánh dấu đã sửa.
5. Refresh vẫn giữ đúng dữ liệu, đồng thời phân biệt chưa QC với đã QC không lỗi.

Trước khi xây toàn bộ màn hình, làm prototype Matrix với kích thước dữ liệu gần thực tế để xác nhận hiệu năng, custom editor và keyboard/focus.

## 11. Các thành phần chưa đưa vào MVP

- Supabase Cloud, Vercel hoặc dịch vụ backend managed.
- Self-host toàn bộ Supabase.
- Redis, message broker, Socket.IO hoặc WebSocket service riêng.
- Backend NestJS/Express tách rời.
- Object storage, đồng bộ CVAT, annotation versioning.
- Dashboard thống kê và import/export Excel hai chiều.

Chỉ bổ sung khi xuất hiện nhu cầu nằm ngoài khả năng hoặc phạm vi của kiến trúc hiện tại.

## 12. Tài liệu tham khảo

- [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting)
- [Docker: Containerize a Next.js application](https://docs.docker.com/guides/nextjs/)
- [Docker volumes](https://docs.docker.com/engine/storage/volumes/)
- [shadcn/ui: React Hook Form](https://ui.shadcn.com/docs/forms/react-hook-form)
- [AG Grid: Community vs Enterprise](https://www.ag-grid.com/react-data-grid/community-vs-enterprise/)
- [AG Grid: DOM virtualization](https://www.ag-grid.com/react-data-grid/dom-virtualisation/)
- [AG Grid: Custom cell editors](https://www.ag-grid.com/react-data-grid/cell-editors/)
- [AG Grid: Cell selection](https://www.ag-grid.com/react-data-grid/cell-selection/)
- [Drizzle migrations](https://orm.drizzle.team/docs/migrations)
- [Drizzle transactions](https://orm.drizzle.team/docs/transactions)
- [Better Auth: Next.js](https://better-auth.com/docs/integrations/next)
- [Better Auth: Drizzle adapter](https://better-auth.com/docs/adapters/drizzle)
- [TanStack Query: Query invalidation](https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation)
- [MDN: Server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)
- [PostgreSQL: NOTIFY](https://www.postgresql.org/docs/current/sql-notify.html)

## 13. Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung |
| --- | --- | --- |
| v0.1 | 08/11/2026 | Tạo tài liệu stack MVP chạy local bằng Docker; ghi nhận lựa chọn UI, database, authentication, realtime và lưu trữ. |

Các lần cập nhật tiếp theo giữ nguyên tên file, tăng version ở đầu tài liệu và bổ sung lịch sử thay đổi tại đây.

## Bổ sung UI tổng quan — 2026-11-09

Recharts được thêm theo yêu cầu người dùng để hiển thị dashboard minh họa. Phiên bản exact tại [package.json](../../package.json); phạm vi UI tại [quyết định dashboard](../decisions.md#dashboard-tổng-quan-minh-họa--đã-chốt-2026-11-09); ý nghĩa Task hiện hành tại [workflow Group → Task → Job](../decisions.md#group--task--job--thay-thế-workflow-cũ-2026-11-09). Không thay stack dữ liệu hoặc transport.
