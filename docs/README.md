# Tài liệu FrameRelay

Đây là điểm bắt đầu đọc và nguồn quy tắc tổ chức tài liệu dự án. [README ở root](../README.md) hướng dẫn chạy, kiểm thử và vận hành local; [AGENTS.md](../AGENTS.md) quy định cách agent làm việc trong repository.

## Đọc theo công việc

| Công việc | Thứ tự đọc |
| --- | --- |
| Làm quen dự án | [Yêu cầu MVP](product/mvp-requirements.md) → [Kiến trúc hiện tại](ARCHITECTURE.md) → [Lộ trình](ROADMAP.md) |
| Triển khai tính năng | AGENTS.md → kiến trúc → lộ trình → yêu cầu liên quan → [Stack](engineering/technology-stack.md) → [Quyết định](decisions.md) → hướng dẫn kỹ thuật liên quan → milestone plan |
| Sửa UI | Kiến trúc → [Design system](engineering/design-system.md) → [Kiểm thử](engineering/testing.md) |
| Sửa backend hoặc realtime | Kiến trúc → quyết định → [Backend](engineering/backend.md) → [Realtime](engineering/realtime.md) nếu liên quan → kiểm thử |
| Giao việc cho agent | AGENTS.md → [Quy trình agents](agents/README.md) → [Mẫu task](agents/task-template.md) → [Registry skills](agents/skills.md) |
| Tra cứu việc đã làm | Lộ trình → kế hoạch tương ứng; với foundation ban đầu, xem [báo cáo setup](archive/setup/setup-report.md) |

## Cấu trúc thư mục

```text
docs/
  README.md                      # Chỉ mục và quy tắc tài liệu
  ARCHITECTURE.md                 # Hệ thống thực sự đang có
  ROADMAP.md                      # Trạng thái và thứ tự milestones
  decisions.md                   # Quyết định đã chốt và câu hỏi còn mở
  product/
    mvp-requirements.md           # Phạm vi, workflow, tiêu chí MVP
  engineering/
    technology-stack.md          # Lựa chọn công nghệ và định hướng tích hợp
    design-system.md             # Quy tắc giao diện
    matrix-region-contract.md    # Contract kỹ thuật đọc vùng Matrix
    backend.md                   # Hướng dẫn backend
    realtime.md                  # Contract realtime cần triển khai
    testing.md                   # Cách kiểm thử và vị trí tests
  agents/
    README.md                    # Quy trình điều phối
    task-template.md             # Mẫu giao việc và bàn giao
    skills.md                    # Skills thực sự đã cài và mốc xem xét thêm
  plans/
    mXX-slug.md                  # Cách thực hiện từng milestone
  archive/
    setup/
      Development-Setup-Plan.md   # Kế hoạch setup lịch sử
      setup-report.md            # Bằng chứng nghiệm thu setup
```

Các kế hoạch đã hoàn tất: [M05 — cấu trúc feature-based](plans/m05-feature-based-structure.md), [M06 — tổ chức tài liệu](plans/m06-documentation-structure.md), [M08 — prototype Matrix](plans/m08-matrix-prototype.md), [M09 — auth và nhóm](plans/m09-auth-groups.md), [M10 — Job và Track](plans/m10-project-workspace.md), [M11 — gửi QC và Inbox HTTP](plans/m11-submissions-inbox.md). Trạng thái và bước tiếp theo xem tại [lộ trình](ROADMAP.md).


Contract kỹ thuật Matrix: [đọc vùng và ô thưa](engineering/matrix-region-contract.md).

Cấu hình sub-agent project-local: xem [quy trình agents](agents/README.md). Đợt bổ sung công cụ: [M19 — sub-agents và skills](plans/m19-agent-skills-setup.md).

Kế hoạch MVP sau setup:

- [M07 — Chốt contract nghiệp vụ MVP](plans/m07-product-contracts.md).
- [M08 — Prototype kỹ thuật QC Matrix](plans/m08-matrix-prototype.md).
- [M09 — Đăng nhập, nhóm và membership](plans/m09-auth-groups.md).
- [Bổ sung M09 — Danh sách và dialog tạo nhóm](plans/m09-groups-directory.md).
- [M10 — Job workspace, phân công và Track](plans/m10-project-workspace.md).
- [M11 — Send to QC, Inbox và thông báo lưu bền vững](plans/m11-submissions-inbox.md).
- [M12 — Matrix thật, feedback và cập nhật đã sửa](plans/m12-qc-feedback.md).
- [M13 — SSE và phục hồi thông báo](plans/m13-realtime-recovery.md).
- [M14 — Nghiệm thu và bàn giao MVP local](plans/m14-mvp-release.md).
- [M24 — Loading dùng chung](plans/m24-shared-loading.md).
- [M25 — Điều hướng Job trong nhóm và gỡ giao diện cũ](plans/m25-job-navigation-reset.md).
- [M22 — Group → Task → Job và form thành viên](plans/m22-task-job-workflow.md).
- [M21 — Dashboard tổng quan minh họa](plans/m21-overview-dashboard.md).
- [M20 — Chuẩn hóa header và bố cục trang nghiệp vụ](plans/m20-page-layout.md).
- [M43 — Làm sạch layout workspace](plans/m43-workspace-layout-cleanup.md).
- [M41 — Thông báo trên header](plans/m41-header-notifications.md).
- [M42 — Hàng đợi công việc và thông báo trình duyệt](plans/m42-work-queue-browser-notifications.md) (đề xuất chờ duyệt).
- [M40 — Trang tài khoản độc lập](plans/m40-standalone-auth.md).
- [M18 — Đồng bộ và tinh gọn UI auth](plans/m18-auth-ui-cleanup.md).
- [M17 — Chỉnh sửa thông tin cá nhân](plans/m17-account-profile.md) (yêu cầu tài khoản bổ sung).
- [M16 — Sidebar và menu tài khoản](plans/m16-sidebar-account.md) (yêu cầu UI bổ sung).
- [M15 — Bộ component shadcn/ui và Atomic Design](plans/m15-ui-foundation.md) (yêu cầu UI bổ sung).

Hồ sơ foundation ban đầu gồm [kế hoạch setup](archive/setup/Development-Setup-Plan.md) và [báo cáo nghiệm thu](archive/setup/setup-report.md); đọc để tra cứu lịch sử, không dùng làm chỉ dẫn lặp lại setup.

## Mỗi thông tin có một nơi chịu trách nhiệm

| Câu hỏi cần trả lời | Nguồn cập nhật chính | Khi nào cập nhật |
| --- | --- | --- |
| Sản phẩm cần làm gì? | `product/mvp-requirements.md` | Phạm vi, workflow hoặc acceptance criteria thay đổi |
| Code hiện đang hoạt động thế nào? | `ARCHITECTURE.md` | Ranh giới, flow, contract hoặc schema thực tế thay đổi; có link tới code làm bằng chứng |
| Đã làm gì, đang làm gì, tiếp theo là gì? | `ROADMAP.md` | Trạng thái milestone thay đổi; chỉ đánh dấu xong sau kiểm chứng |
| Vì sao chọn hoặc còn phải chốt điều gì? | `decisions.md` | Chấp nhận, thay thế quyết định hoặc phát hiện câu hỏi chặn triển khai |
| Chọn công nghệ nào và dùng với mục đích gì? | `engineering/technology-stack.md` | Lựa chọn công nghệ thay đổi; phiên bản thực tế tra manifest, lockfile và cấu hình image |
| Làm và kiểm tra theo quy tắc nào? | Tài liệu chuyên đề trong `engineering/` | Quy tắc UI, backend, realtime hoặc kiểm thử thay đổi |
| Milestone này thực hiện ra sao? | `plans/mXX-slug.md` | Viết trước thay đổi đáng kể; bổ sung kết quả và checks thực sự chạy khi nghiệm thu |
| Agent nhận và bàn giao việc thế nào? | `agents/` | Quy trình phối hợp hoặc registry skills thay đổi |
| Lần setup trước đã diễn ra thế nào? | `archive/setup/` | Giữ hồ sơ; chỉ sửa liên kết, lỗi trình bày hoặc thêm ghi chú lịch sử rõ ràng |

Tài liệu khác dẫn link tới nguồn chính thay vì chép lại danh sách quyết định, trạng thái hoặc hướng dẫn dài. Ví dụ, MVP nêu yêu cầu realtime; contract chi tiết ở `engineering/realtime.md`; architecture chỉ mô tả phần đã có code. Khi tài liệu và code khác nhau, kiểm tra code, nêu sai lệch rồi sửa đúng nguồn; không coi yêu cầu tương lai là hành vi đã triển khai.

## Quy tắc viết và đặt tên

1. Viết nội dung dự án bằng tiếng Việt; giữ identifiers, tên file và đường dẫn bằng tiếng Anh. Mỗi tài liệu có một tiêu đề H1 và một mục đích rõ.
2. File/thư mục mới dùng `kebab-case`. Giữ `README.md`, `ARCHITECTURE.md`, `ROADMAP.md` và tên lịch sử `Development-Setup-Plan.md`. Plan dùng `mXX-slug.md`, khớp mã milestone trong lộ trình. Không tạo các bản `final`, `new`, `v2` song song cho cùng nội dung; Git lưu lịch sử.
3. Đặt tài liệu theo mục đích trong các nhóm hiện có. Chỉ tạo thư mục khi có nội dung thực sự cần phân nhóm; không thêm file rỗng. Cấp đầu `docs/` giữ các điểm vào chung trong cây trên.
4. Tài liệu hiện hành nêu phạm vi và phân biệt phần đã triển khai, quy tắc bắt buộc khi triển khai, và đề xuất chưa chốt. Ghi ngày dạng `YYYY-MM-DD` khi thêm mốc mới; ngày và cách trình bày trong hồ sơ lịch sử được giữ nguyên.
5. Plan mới nêu trạng thái, bối cảnh, phạm vi, điểm tích hợp, các task và cách kiểm chứng. Task trong roadmap dùng T1/T2 với **WHAT**, **WHERE**, **VERIFY**; chi tiết cách làm nằm trong plan. Khi hoàn tất, bổ sung ngày, checks đã chạy, kết quả và giới hạn; không viết lại baseline như thể kết quả đã có từ đầu.
6. Quyết định mới cần nêu trạng thái (đã chốt/còn mở/được thay thế), ngày, bối cảnh, lựa chọn và tác động. Khi thay quyết định, giữ dấu vết cùng link tới quyết định mới. Các mục setup cũ giữ cách trình bày lịch sử.
7. Dùng link Markdown tương đối cho tài liệu và code; không dùng đường dẫn tuyệt đối theo máy cá nhân. Khi di chuyển file, sửa cả liên kết đi và liên kết đến. Đường dẫn trong code block lịch sử chỉ đổi khi là hướng dẫn hiện hành, không sửa bằng chứng cũ.
8. Giữ chiều tham chiếu: roadmap → plan → architecture. Architecture không dẫn ngược về roadmap/plans. Chỉ mục được liên kết tới mọi nhóm.

## Quy trình cập nhật

1. Xác định nguồn chịu trách nhiệm trong bảng trên; sửa tại đó trước. Việc mới đáng kể cần plan trước khi triển khai và liên kết từ roadmap.
2. Cập nhật tài liệu bị tác động trong cùng thay đổi. Nếu thêm/di chuyển tài liệu, sửa chỉ mục này, các link tham chiếu và đường dẫn trong AGENTS.md nếu liên quan.
3. Kiểm tra link nội bộ, anchor khi có, đường dẫn cũ, `git diff --check` và đối chiếu các mô tả hiện trạng với code liên quan. Chỉ thay Markdown thì kiểm chứng tài liệu là đủ; khi thay code, chạy các checks phù hợp theo AGENTS.md và hướng dẫn kiểm thử.
4. Ghi kết quả kiểm chứng thực tế vào plan nếu có; không biến tài liệu hiện hành thành nhật ký phiên làm việc. Hồ sơ đã hoàn tất chỉ chuyển vào `archive/` khi đã có nguồn hiện hành thay thế, kèm ghi chú phạm vi lịch sử và link tới nguồn mới. Milestone plans tiếp tục ở `plans/` để roadmap giữ được lịch sử thiết kế.

- [M23 — Dialog thành viên nhóm](plans/m23-group-members-dialog.md): vai trò, Job theo quyền và khóa loại/rời nhóm khi đã gán.

- [M26 — Ma trận thông tin Job](plans/m26-job-matrix.md): bảng ID/Class/frame, danh mục lỗi mặc định và phạm vi chỉ đọc.
- [M27 — Tinh gọn feature Jobs](plans/m27-jobs-refactor.md): hooks API/tương tác, constants và UI dùng chung.
- [M28 — Action theo phân công Job](plans/m28-job-role-actions.md): hoàn thành ID, QC/sửa lỗi và log.
- [M29 — Ma trận theo số lượng object](plans/m29-object-matrix.md): ID 1…objectCount và hoàn thành cuối hàng.
- [M30 — Cuộn tải thêm và virtual hóa](plans/m30-matrix-infinite-scroll.md): tải ID theo viewport và giới hạn DOM.

- [M31 — Gom component Jobs theo trách nhiệm](plans/m31-jobs-component-folders.md): thư mục Task/form/Matrix và các component con.

- [M32 — Giảm cập nhật Matrix và làm rõ header](plans/m32-matrix-render-header.md): cấu hình grid ổn định, header phân cột và ID gọn.
- [M33 — Giới hạn cập nhật khi hoàn thành ID](plans/m33-matrix-checkbox-updates.md): structural sharing và refresh riêng cột hoàn thành.

- [M34 — Tiến độ Annotation](plans/m34-annotation-progress.md): thêm ID, trạng thái từng frame và gửi QC từng phần.
- [M35 — Dark mode](plans/m35-dark-mode.md): theme theo thiết bị và popover chuyển giao diện.

- [M36 — Lịch sử Job cuộn tải thêm](plans/m36-job-activity-feed.md).

- [M37 — Phạm vi xuất hiện của object](plans/m37-track-presence.md): phương án lịch sử đã được thay thế bằng thao tác trực tiếp trên ô ở M39.

- [M38 — Tổng quan từ database](plans/m38-overview-database.md): số liệu thật, quyền truy cập và bộ lọc nhóm.

- [M39 — Đổi trạng thái Annotation trực tiếp](plans/m39-direct-annotation-cells.md): click/Enter từng frame không dialog, đồng thời giữ checkbox chọn tất cả.

- [M44 — Ghi chú ID, cấu hình batch và tiến độ Job](plans/m44-matrix-notes-progress.md).
- [M45 — Đồng bộ dữ liệu Job realtime](plans/m45-job-data-sync.md) (đã nghiệm thu).
- [Bổ sung M45 — Đồng bộ theo ngưỡng ID và Gửi luôn](plans/m45-batch-sync.md) (đang nghiệm thu).
