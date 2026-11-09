# Lộ trình FrameRelay

Ngày cập nhật kế hoạch MVP: 2026-11-09. Phase 1 đã hoàn tất; Phase 2 đang làm rõ nghiệp vụ M07; M08 đã hoàn tất prototype kỹ thuật, các tính năng nghiệp vụ Phase 3–7 chưa triển khai. Mốc tiếp theo vẫn là hoàn tất quyết định M07.

| Phase | Kết quả chính | Milestones | Trạng thái |
| --- | --- | --- | --- |
| 1 | Foundation và tổ chức repository | M01–M06 | Hoàn tất |
| 2 | Contract nghiệp vụ và prototype Matrix | M07–M08 | M08 hoàn tất; đang làm rõ M07 |
| 3 | Auth và groups/membership | M09 | Chưa bắt đầu |
| 4 | Job workspace, phân công và Track | M10 | Chưa bắt đầu |
| 5 | Submission, Matrix, feedback, kiểm tra lại và log | M11–M12 | Chưa bắt đầu |
| 6 | Thông báo realtime và recovery | M13 | Chưa bắt đầu |
| 7 | Nghiệm thu và bàn giao local | M14 | Chưa bắt đầu |

## Phase 1 — Nền tảng và tổ chức code

Mục tiêu: nền tảng chạy local, code có ranh giới rõ trước khi phát triển nghiệp vụ. Thứ tự: setup → feature-based → các tính năng MVP.

- [x] **M01–M04 — Development setup (Hoàn tất 2026-11-09):**

  > Hoàn tất repository, agent workflow, skills cần thiết, Next.js và Docker/PostgreSQL foundation. Bằng chứng tại [setup report](archive/setup/setup-report.md); kế hoạch lịch sử tại [setup plan](archive/setup/Development-Setup-Plan.md).

  - **Kết quả**: foundation local đã được nghiệm thu; chưa triển khai auth hoặc nghiệp vụ MVP.

- [x] **M05 — Cấu trúc feature-based và hướng dẫn agent (Hoàn tất 2026-11-09):**

  > **Mục tiêu**: gom code theo tính năng, giữ shared infrastructure và route adapters nhỏ.
  >
  > **Reference plan**: [m05-feature-based-structure.md](plans/m05-feature-based-structure.md).

  - [x] **T1 — Source và tooling:** chuyển overview vào feature, code dùng chung vào shared; cập nhật imports, shadcn aliases và Drizzle schema path. Xác minh bằng lint, typecheck và build.
  - [x] **T2 — Tài liệu và agents:** cập nhật AGENTS.md, architecture, roadmap và các tài liệu đang mô tả đường dẫn cũ. Xác minh links và đối chiếu module map với source.
  - [x] **T3 — Hồi quy:** chạy unit tests và browser smoke trên source sau refactor. Giữ nguyên giao diện, routes và schema.

  - **Kết quả**: cấu trúc feature-based và quy tắc để các agents mở rộng nhất quán.

- [x] **M06 — Tổ chức hệ thống tài liệu (Hoàn tất 2026-11-09):**

  > **Kế hoạch**: [m06-documentation-structure.md](plans/m06-documentation-structure.md).

  - [x] **T1 — Phân loại:** **WHAT** gom tài liệu theo mục đích, cập nhật liên kết; **WHERE** `docs/product/`, `docs/engineering/`, `docs/agents/`, `docs/archive/setup/`; **VERIFY** kiểm tra liên kết nội bộ và đường dẫn cũ ngoài hồ sơ lịch sử.
  - [x] **T2 — Quy tắc và điều hướng:** **WHAT** thêm chỉ mục, nguồn chịu trách nhiệm và quy trình bảo trì; **WHERE** `docs/README.md`, README root, AGENTS.md và tài liệu tham chiếu; **VERIFY** độ phủ chỉ mục, chiều liên kết architecture và `git diff --check`.

  - **Kết quả**: tài liệu có điểm bắt đầu và quy tắc bảo trì thống nhất; liên kết nội bộ, anchor và độ phủ chỉ mục đã kiểm chứng. Không thay đổi source ứng dụng.

## Phase 2 — Chốt nghiệp vụ và kiểm chứng Matrix

**Điều kiện kết thúc phase:** Quyết định nghiệp vụ được xác nhận; prototype chứng minh editor, bàn phím và cách tải theo vùng khả thi.

- [ ] **M07 — Chốt contract nghiệp vụ MVP — đang làm rõ, chưa hoàn tất.** [Kế hoạch](plans/m07-product-contracts.md).

  - [ ] **T1:** **WHAT** Chốt quyền và truy cập; **WHERE** docs/decisions.md; docs/product/mvp-requirements.md; **VERIFY** người dùng xác nhận ma trận quyền, tài khoản và membership.
  - [ ] **T2:** **WHAT** Chốt range và workflow; **WHERE** docs/decisions.md; docs/product/mvp-requirements.md; **VERIFY** áp dụng range đóng, chặn phần chờ QC, gửi lại sau sửa; lời nhắc đã hoãn.
  - [ ] **T3:** **WHAT** Rà contract theo yêu cầu; **WHERE** docs/product/mvp-requirements.md; milestone plans; **VERIFY** đủ tiêu chí hiện hành, gồm kiểm tra lại/log; không có mặc định ngầm.

- [x] **M08 — Prototype kỹ thuật QC Matrix — hoàn tất 2026-11-09.** [Kế hoạch](plans/m08-matrix-prototype.md).

  - [x] **T1:** **WHAT** Dựng editor Matrix thử nghiệm; **WHERE** src/features/qc-matrix/; entry point thử nghiệm; **VERIFY** multi-select, commit/cancel và focus bằng bàn phím.
  - [x] **T2:** **WHAT** Đo tải gần thực tế; **WHERE** src/features/qc-matrix/; tests/e2e/; **VERIFY** có dữ liệu/máy/ngưỡng và kết quả tái lập.
  - [x] **T3:** **WHAT** Chốt contract đọc theo vùng; **WHERE** contract qc-matrix; docs/engineering/design-system.md; **VERIFY** payload hữu hạn và phân biệt đúng trạng thái ô.

  - **Kết quả**: editor/focus và 36 mẫu production đạt ngưỡng; mặc định 100 frame, tối đa 200 frame × 50 Track/lần tải, không giới hạn tổng quy mô Job từ UI. Contract đọc vùng có validation; route thử đã gỡ, chưa nối DB hoặc quyền nghiệp vụ. Bằng chứng và giới hạn tại kế hoạch M08.

## Phase 3 — Tài khoản và không gian nhóm

**Điều kiện kết thúc phase:** Hai tài khoản có session thật, tạo/join nhóm theo contract và được kiểm tra quyền ở server.

- [ ] **M09 — Đăng nhập, nhóm và membership — chưa bắt đầu.** [Kế hoạch](plans/m09-auth-groups.md).

  - [ ] **T1:** **WHAT** Tích hợp auth/session; **WHERE** src/features/auth/; src/app/; drizzle/; **VERIFY** login/logout/hết hạn session và migration DB test.
  - [ ] **T2:** **WHAT** Tạo/join nhóm và role; **WHERE** src/features/groups/; src/app/; **VERIFY** tách nhóm, kiểm tra quyền trực tiếp và thay membership.
  - [ ] **T3:** **WHAT** Nối shell và kiểm tra hành trình; **WHERE** src/app/; overview; shared layout; **VERIFY** hai session độc lập, refresh và logout.

## Phase 4 — Job workspace và phân công

**Điều kiện kết thúc phase:** Tạo được Job/cặp Annotator–QC/Track; người tạo nhóm có quyền tạo và gán Job.

- [ ] **M10 — Job workspace, phân công và Track — chưa bắt đầu.** [Kế hoạch](plans/m10-project-workspace.md).

  - [ ] **T1:** **WHAT** Tạo Job/cặp Annotator–QC/Track; **WHERE** src/features/jobs/; **VERIFY** FK, uniqueness, bounds và phạm vi nhóm.
  - [ ] **T2:** **WHAT** Track và bộ mã lỗi; **WHERE** groups; jobs; seed/schema sở hữu; **VERIFY** frame/Track hợp lệ, bộ mã từ dữ liệu; không xây lời nhắc.
  - [ ] **T3:** **WHAT** Nối workspace và contract; **WHERE** src/app/; jobs; **VERIFY** dữ liệu thật giữ sau refresh, imports không tạo vòng.

## Phase 5 — Vòng phối hợp Annotation–QC

**Điều kiện kết thúc phase:** Hoàn thành gửi → QC → feedback → sửa → gửi kiểm tra lại → QC xác nhận, có log, lưu DB và kiểm chứng bằng HTTP/refetch.

- [ ] **M11 — Send to QC, Inbox và thông báo lưu bền vững — chưa bắt đầu.** [Kế hoạch](plans/m11-submissions-inbox.md).

  - [ ] **T1:** **WHAT** Gửi submission nguyên tử; **WHERE** src/features/submissions/; notifications; drizzle/; **VERIFY** range hợp lệ, retry không trùng, rollback toàn bộ.
  - [ ] **T2:** **WHAT** Inbox và thông báo qua HTTP; **WHERE** submissions; notifications; src/app/; **VERIFY** đúng người nhận, đọc/phân trang và deep link.
  - [ ] **T3:** **WHAT** Contract notification giao dịch; **WHERE** src/features/notifications/; **VERIFY** cursor/version rõ, service không phụ thuộc SSE.

- [ ] **M12 — Matrix thật, feedback và cập nhật đã sửa — chưa bắt đầu.** [Kế hoạch](plans/m12-qc-feedback.md).

  - [ ] **T1:** **WHAT** Matrix đọc/lưu dữ liệu theo vùng; **WHERE** src/features/qc-matrix/; src/app/; drizzle/; **VERIFY** sparse cells, payload/index và quyền phạm vi.
  - [ ] **T2:** **WHAT** Mã lỗi, trạng thái và revision; **WHERE** src/features/qc-matrix/; tests/integration/; **VERIFY** nhiều lỗi, Fixed giữ mã cũ, conflict không overwrite.
  - [ ] **T3:** **WHAT** Feedback và vòng sửa lỗi; **WHERE** qc-matrix; submissions; notifications; **VERIFY** hai tài khoản hoàn tất vòng sửa/kiểm tra lại có log, retry an toàn.

## Phase 6 — Realtime và khả năng phục hồi

**Điều kiện kết thúc phase:** Hai chiều SSE đúng người nhận, có tải bù khi ngắt mạng/restart và giới hạn tài nguyên.

- [ ] **M13 — SSE và phục hồi thông báo — chưa bắt đầu.** [Kế hoạch](plans/m13-realtime-recovery.md).

  - [ ] **T1:** **WHAT** Listener và SSE có xác thực; **WHERE** notifications/server; src/app/api/notifications/; **VERIFY** một listener/process, cleanup và quyền stream.
  - [ ] **T2:** **WHAT** Tải bù và cập nhật cache; **WHERE** notifications/hooks; query keys liên quan; **VERIFY** không mất/trùng event khi fetch/subscribe và reconnect.
  - [ ] **T3:** **WHAT** Đo tải và thử sự cố; **WHERE** tests/integration/; tests/e2e/; **VERIFY** restart, session/role đổi, slow client và bounded buffers.

## Phase 7 — Nghiệm thu và bàn giao local

**Điều kiện kết thúc phase:** Đủ acceptance criteria, chạy Docker hiện tại, giữ dữ liệu và diễn tập backup/restore trên DB test.

- [ ] **M14 — Nghiệm thu và bàn giao MVP local — chưa bắt đầu.** [Kế hoạch](plans/m14-mvp-release.md).

  - [ ] **T1:** **WHAT** Nghiệm thu toàn bộ MVP; **WHERE** tests/e2e/; tests/integration/; **VERIFY** tiêu chí hiện hành trên source/build hiện tại; gồm kiểm tra lại, log và chống gửi trùng.
  - [ ] **T2:** **WHAT** Vận hành và backup/restore; **WHERE** Compose; README.md; hướng dẫn backend; **VERIFY** runtime offline, restart giữ dữ liệu, restore DB test.
  - [ ] **T3:** **WHAT** Bàn giao và ghi bằng chứng; **WHERE** docs/ARCHITECTURE.md; ROADMAP.md; hướng dẫn; **VERIFY** checks phù hợp đạt, giới hạn ghi rõ, ngày hoàn tất có bằng chứng.

## Thứ tự thực hiện và các điểm chặn

M07 → M08 → M09 → M10 → M11 → M12 → M13 → M14 là thứ tự ưu tiên. Khảo sát kỹ thuật M08 và phần auth độc lập của M09 có thể tiến hành trong khi chờ quyết định không liên quan; không triển khai schema/hành vi phụ thuộc trước khi người dùng xác nhận. Không mặc định phân công song song cho agents.

Các câu hỏi còn mở chỉ được cập nhật tại [decision log](decisions.md#chưa-chốt--chặn-phần-nghiệp-vụ-liên-quan). M07 thu thập câu trả lời; M09 cần quyền/tài khoản/membership; M10 còn chi tiết Job/frame/đổi cặp; M11 cần triển khai đúng quy tắc overlap/gửi lại đã chốt; M12 cần quyền ô và Fixed/kiểm tra lại. M08 phải đạt trước khi xây Matrix thật.

Chưa ấn định lịch theo tuần khi chưa chốt quy mô dữ liệu, máy đích và nguồn lực. Ước lượng lại sau M07–M08, dựa trên kết quả prototype và phạm vi đã xác nhận.

## Quy tắc nghiệm thu

Mỗi milestone có kết quả dùng/kiểm chứng được, không chia riêng một đợt làm toàn bộ UI rồi mới nối backend. Chạy các pnpm checks phù hợp khi thay code; mọi thay đổi DB có integration trên DB test riêng; E2E phải dùng source hiện tại. Chỉ đánh dấu hoàn tất cùng ngày sau khi ghi bằng chứng vào plan tương ứng.

| Tiêu chí MVP trong yêu cầu | Mốc cung cấp | Kiểm chứng cuối |
| --- | --- | --- |
| Nhóm/Job với cặp Annotator và QC | M09–M10 | M14 |
| Nhập Track và frame ranges | M10–M11 | M14 |
| Gửi bất cứ lúc nào tới QC của Job | M11 | M14 |
| QC nhận realtime, mở đúng phần | M11 + M13 | M14 |
| Chọn/bỏ nhiều mã lỗi trong ô | M12 | M14 |
| Phân biệt chưa QC và đã QC không lỗi | M12 | M14 |
| Feedback realtime tới Annotator | M12 + M13 | M14 |
| Báo đã sửa, gửi kiểm tra lại, QC xác nhận và có log | M12 | M14 |
| Refresh không mất dữ liệu | M09–M12 | M14 |
| Log vòng xử lý và không gửi trùng phần chờ QC | M11–M12 | M14 |

## Chủ động hoãn sau MVP

Lời nhắc theo ngưỡng và cấu hình defaults/override, annotation editor, đồng bộ CVAT, annotation versioning, dashboard KPI, tự phân công QC, duyệt nhiều tầng, import/export Excel hai chiều, UI tùy biến danh mục lỗi và triển khai cloud/LAN chưa nằm trong đợt này. Khả năng tùy biến mã lỗi chỉ chuẩn bị bằng dữ liệu có cấu trúc. Không bổ sung Redis, WebSocket, ORM hoặc backend riêng; xem [phạm vi MVP](product/mvp-requirements.md) và [stack](engineering/technology-stack.md).

## Cập nhật nghiệp vụ — 2026-11-09

Người dùng xác nhận Group → nhiều Job, mỗi Job một Annotator và một QC; các lượt gửi theo cặp này. Sau sửa phải gửi QC kiểm tra lại và có log. Đầu frame mặc định 0 nhưng nhập được theo Track/range. Không triển khai tầng Project; role người tạo nhóm mới là đề xuất cần chốt quyền. M07 còn mở overlap khi đang QC, ma trận quyền, chi tiết range, phạm vi log và giữ/bỏ lời nhắc Group/Job. Bảng nghiệm thu phía trên có mục lời nhắc chưa được xác nhận lại; không coi phạm vi cũ đã tự chuyển sang Job.

## Xác nhận bổ sung — 2026-11-09

Người dùng đã đồng ý range đóng hai đầu (20–40 = 21 frame), hoãn lời nhắc khỏi MVP, quyền thêm thành viên/tạo Job/gán cặp thuộc người tạo nhóm. Không gửi trùng Track/frame đang chờ QC; được gửi phần mới và gửi lại sau sửa. Ghi chú này thay các mục còn mở tương ứng trong cập nhật trước. M07 vẫn còn chi tiết membership/đổi người, phạm vi Track và quyền xem/mức chi tiết log; M08 có thể bắt đầu khảo sát kỹ thuật độc lập.

## Bổ sung theo yêu cầu — M15 Dashboard tổng quan minh họa

Kế hoạch: [M15](plans/m15-overview-dashboard.md). Người dùng đã duyệt dữ liệu minh họa và Task = Submission. M15 không thay thứ tự hoặc mức hoàn thành các module nghiệp vụ M07–M14.

- [x] **T1 — UI (Hoàn tất 2026-11-09):** **WHAT** thẻ số người/Job/Task/Group, lọc Group, Recharts và bảng; **WHERE** `src/features/overview/`, manifest và lockfile; **VERIFY** lint/typecheck/build, unit tổng hợp và browser desktop/mobile.
- [x] **T2 — Tài liệu (Hoàn tất 2026-11-09):** **WHAT** ghi rõ phạm vi minh họa và nghĩa Task; **WHERE** yêu cầu, quyết định, kiến trúc và hướng dẫn liên quan; **VERIFY** đối chiếu source và kiểm tra links/diff.
