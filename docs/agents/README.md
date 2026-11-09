# Điều phối agents FrameRelay

Đọc [AGENTS.md](../../AGENTS.md), [MVP](../product/mvp-requirements.md) và [stack](../engineering/technology-stack.md) trước khi nhận việc. Foundation ứng dụng đã hoàn tất; cấu hình agent/skills bổ sung được theo dõi tại [M19](../plans/m19-agent-skills-setup.md). Đọc thêm [kiến trúc](../ARCHITECTURE.md) và [roadmap](../ROADMAP.md); không triển khai nghiệp vụ chưa chốt trong decision log.

| Vai trò | Trách nhiệm | Phạm vi được giao |
| --- | --- | --- |
| Lead / Integrator | Chốt contract, chia task, quản lý dependency, tích hợp và nghiệm thu | Manifest, lockfile, cấu hình chung, quyết định, thứ tự migrations |
| Frontend / Matrix | Tokens, app shell, shadcn/ui, form, TanStack Query, AG Grid Community | UI trong feature được giao; primitives/layout trong shared chỉ khi được giao rõ |
| Backend / Data | Drizzle/pg, Better Auth, validation, quyền, transactions, SSE | `src/features/<feature>/server`, schema/validation của feature; shared DB/env và route adapters chỉ định |
| QA / Reviewer | Review độc lập, kiểm thử phù hợp, hồi quy và báo cáo bằng chứng | Unit tests cạnh feature/shared, integration/E2E trong tests và báo cáo; chỉ sửa implementation khi được giao |

## Runtime và giới hạn

Ba custom agents project-local đã được khai báo theo [OpenAI Docs](https://learn.chatgpt.com/docs/agent-configuration/subagents):

| Tên gọi | Cấu hình | Khi dùng |
| --- | --- | --- |
| `framerelay-frontend` | [Frontend/Matrix](../../.codex/agents/framerelay-frontend.toml) | UI, form, Query và Matrix trong feature được giao |
| `framerelay-backend` | [Backend/Data](../../.codex/agents/framerelay-backend.toml) | Server, auth/session, database và contract realtime |
| `framerelay-qa` | [QA/Reviewer](../../.codex/agents/framerelay-qa.toml) | Review độc lập, mặc định chỉ đọc |

Lead là phiên chính, không cần agent thường trực riêng. Các role kế thừa model, reasoning và quyền phiên chính; không đặt giới hạn concurrency trong repo. Hướng dẫn chỉ đọc của QA là quy tắc hành vi, không tạo sandbox riêng.

Codex hỗ trợ custom agents đọc `.codex/agents/*.toml` khi phát hiện cấu hình dự án. Mở phiên mới tại root sau khi thêm cấu hình; kiểm tra client có phát hiện tên role trước khi dựa vào tự động nạp. Ví dụ: “Dùng sub-agent `framerelay-qa` review chỉ đọc feature auth, báo lỗi kèm file/dòng và checks đã chạy.”

Runtime hiện tại có công cụ native `collaboration.spawn_agent`, `send_message`, `followup_task`, `list_agents`, `wait_agent` và `interrupt_agent`, nhưng không có tham số chọn custom role. Trong runtime này, Lead đọc TOML rồi truyền `developer_instructions` cùng task scope cho `spawn_agent`. Không coi smoke native này là bằng chứng client đã tự phát hiện role. Markdown trong `docs/agents/` mô tả quy trình, không đăng ký agent.
Kiểm tra số slot và khả năng delegation trong runtime đang dùng; không giả định giới hạn của phiên setup áp dụng cho mọi phiên. Chỉ khởi chạy sub-agents khi có yêu cầu hoặc chỉ dẫn áp dụng cho phép. Không cần worker chạy thường trực. Dùng cùng workspace thì thay đổi file xuất hiện ngay: một file chỉ có một writer tại một thời điểm. Lead giữ manifest, lockfile và migration chain.

## Quy trình giao việc

1. Lead chốt đầu vào/contract và điền [mẫu task](task-template.md), ghi rõ file được sửa, file chỉ được đọc và phụ thuộc.
2. Gọi `spawn_agent` với tên task, ngữ cảnh nguồn, phạm vi và tiêu chí nghiệm thu. Không giao task phụ thuộc trước khi đầu vào đạt yêu cầu.
3. Trao đổi bằng `send_message`; dùng `followup_task` khi giao tiếp việc cho agent đã xong. Theo dõi bằng `list_agents` và chờ bằng `wait_agent` thay vì poll liên tục.
4. Agent báo thay đổi, checks thực sự đã chạy, kết quả và vấn đề còn lại. QA review theo bằng chứng; Lead tích hợp tuần tự rồi chạy checks phù hợp trên kết quả đã gộp.
5. Nếu dùng checkout riêng, không giả định checks của từng checkout thay thế checks sau tích hợp. Không cho nhiều agents đồng thời sửa lockfile hay migrations.

Ưu tiên giao ownership theo feature, tránh hai agents frontend/backend cùng sửa một file. Mỗi task phải chỉ rõ feature, public contract và shared files cần Lead xử lý.

Frontend có thể dùng fixture theo contract khi backend đang làm; bỏ fixture khỏi đường chạy thật lúc tích hợp. Mọi thay đổi transport, cloud service, quyền nghiệp vụ hoặc phạm vi phải quay về nguồn yêu cầu và decision log.

## Smoke task M2

Ngày 09/11/2026, Lead đã thực sự gọi native sub-agent `setup_review`, truyền nhiệm vụ đọc `AGENTS.md` và kế hoạch setup, chỉ giao hai file trong `docs/agents/`. Agent đọc đúng ngữ cảnh, tạo hướng dẫn này cùng task template và trả báo cáo cho Lead. Bằng chứng gọi và kết quả nằm trong lịch sử collaboration của phiên; tài liệu không phải cấu hình agent tự chạy.


## Kiểm chứng cấu hình M19

Ngày 2026-11-09, native sub-agent `agent_setup_smoke` đã nhận task chỉ đọc, đọc cấu hình QA và cả ba TOML, parse bằng Python 3.12 `tomllib`, trả review và bàn giao. Các file đủ trường bắt buộc, tên duy nhất, không override model/quyền. Lead đã sửa chỉ dẫn Backend để báo khi skills chưa cài và dùng tài liệu dự án trong thời gian chờ. Kiểm chứng này xác nhận delegation và instructions được đọc trực tiếp; chưa xác nhận tự động phát hiện custom roles trong client mới.
