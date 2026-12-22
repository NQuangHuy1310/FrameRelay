# Lộ trình FrameRelay

## Đang nghiệm thu — Bổ sung M45: ngưỡng ID và Gửi luôn (2026-12-22)

[Kế hoạch con](plans/m45-batch-sync.md) đã triển khai. WHAT/WHERE/VERIFY của từng task nằm trong kế hoạch.

- [x] **T1 (2026-12-22):** Ngưỡng theo ID trọn vẹn và gửi hết phần chờ.
- [x] **T2 (2026-12-22):** Tín hiệu realtime theo phạm vi nhận.
- [x] **T3 (2026-12-22):** Popover ngưỡng và action Gửi luôn.
- [ ] **T4:** Đã đo 28 → 6 GET, các bài lỗi đã chạy lại đạt trên viewport ghi trong kế hoạch; còn build tổng thể.
- [x] **T5 (2026-12-22):** Đồng bộ tài liệu với hành vi đã kiểm chứng.

## Đã nghiệm thu — M45 Đồng bộ dữ liệu Job (2026-12-22)

[Kế hoạch M45](plans/m45-job-data-sync.md). Phạm vi đồng bộ là dữ liệu Job đang xem và hàng đợi liên quan. Bằng chứng kiểm thử và cách đo tải nằm trong kế hoạch.

- [x] **T1 (2026-12-22)** — WHAT Giữ revision lúc mở editor QC. WHERE Matrix và Job. VERIFY E2E desktop/narrow trả 409 và giữ ô đã sửa.
- [x] **T2 (2026-12-22)** — WHAT Phát UUID Job cùng transaction activity. WHERE activity và Job contract. VERIFY PostgreSQL test kiểm tra ghi, rollback, retry và GET.
- [x] **T3 (2026-12-22)** — WHAT Định tuyến tín hiệu Job đúng người nhận. WHERE listener và SSE. VERIFY Integration kiểm tra role, reconnect, giới hạn bộ đệm và replay.
- [x] **T4 (2026-12-22)** — WHAT Gom tín hiệu, đợi tải thêm và dự phòng khi mất SSE. WHERE app runtime và hooks query. VERIFY Unit, Matrix E2E và hàng đợi có lỗi nối trang.
- [x] **T5 (2026-12-22)** — WHAT Nghiệm thu nhiều người và phục hồi. WHERE integration và E2E. VERIFY 120/120 lần cập nhật Matrix trong 2 giây, p95 839 ms, 10 tài khoản/20 tab.
- [x] **T6 (2026-12-22)** — WHAT Cập nhật contract, kiến trúc và bằng chứng. WHERE architecture, realtime, testing, decisions và kế hoạch M45. VERIFY Khớp code và lượt kiểm thử đã chạy.

## Đang nghiệm thu — M42 (2026-11-11)

[Kế hoạch M42](plans/m42-work-queue-browser-notifications.md). Đã triển khai Đợt A: hàng đợi theo Job, chuông theo sự kiện, SSE cho submission.ready và tùy chọn thông báo desktop khi còn tab. Web Push chưa triển khai; M13 vẫn chưa hoàn tất hai chiều vì workflow feedback M12 chưa có.

- [x] **T1 (2026-11-11):** **WHAT** Duyệt hướng mẫu/contract theo yêu cầu tiếp tục; **WHERE** submissions/prototype và decisions; **VERIFY** mẫu desktop/narrow và người dùng yêu cầu nối tiếp.
- [x] **T2 (2026-11-11):** **WHAT** Hàng đợi DB, tổng độc lập cursor, assignment và định vị Matrix; **WHERE** submissions, jobs/qc-matrix contracts, app; **VERIFY** DB test ranges lớn, open/fixed/verified, phân trang, quyền và E2E sự kiện thật.
- [x] **T3 (2026-11-11):** **WHAT** Chuông mô tả hành động, click mark-read và mở scope Job; **WHERE** notifications/app; **VERIFY** E2E notification/submission và giữ lịch sử M41.
- [x] **T4 (2026-11-11):** **WHAT** Listener/SSE/replay một chiều, invalidation và bounded resources; **WHERE** notifications/server và app runtime; **VERIFY** DB test restart/logout/role, 8 stream/user, buffer client chậm và offline recovery.
- [ ] **T5:** **WHAT** Đã có opt-in, gom/dedup/focus/account switch; còn xác minh popup hệ điều hành thật; **WHERE** notifications browser settings/coordinator; **VERIFY** E2E API giả lập với sự kiện DB thật đã đạt, chưa thay cho kiểm tra Chrome/Edge/Safari thực tế.
- [ ] **T6:** **WHAT** Đồng bộ bằng chứng và nghiệm thu tổng thể; **WHERE** testing và M13/M42; **VERIFY** ghi rõ lỗi E2E ngoài phạm vi và giới hạn desktop/feedback; chưa tuyên bố toàn bộ milestone hoàn tất.

Ngày cập nhật kế hoạch MVP: 2026-11-09. Phase 1 đã hoàn tất; M08 đã đạt prototype, quyết định tài khoản/membership và frame/log đã được bổ sung. M09–M11 hoàn tất tài khoản, nhóm, Job/Track và gửi QC/Inbox HTTP. M12 đã hoàn tất T1.1 (schema/API đọc vùng), tiếp theo T1.2; workflow feedback và mục tiêu tải M13 đã được xác nhận. M13 đã có transport một chiều theo M42; M14 chưa bắt đầu.

| Phase | Kết quả chính | Milestones | Trạng thái |
| --- | --- | --- | --- |
| 1 | Foundation và tổ chức repository | M01–M06 | Hoàn tất |
| 2 | Contract nghiệp vụ và prototype Matrix | M07–M08 | M08 hoàn tất; đang làm rõ M07 |
| 3 | Auth và groups/membership | M09 | Hoàn tất 2026-11-09 |
| 4 | Job workspace, phân công và Track | M10 | Hoàn tất 2026-11-09 |
| 5 | Submission, Matrix, feedback, kiểm tra lại và log | M11–M12 | M11 hoàn tất; M12 đang triển khai |
| 6 | Thông báo realtime và recovery | M13 | Một chiều submission.ready đã triển khai; chưa nghiệm thu hai chiều |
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

- [x] **M09 — Đăng nhập, nhóm và membership — hoàn tất 2026-11-09.** [Kế hoạch](plans/m09-auth-groups.md).

  - [x] **T1:** **WHAT** Tích hợp auth/session; **WHERE** src/features/auth/; src/app/; drizzle/; **VERIFY** login/logout/hết hạn session và migration DB test.
  - [x] **T2:** **WHAT** Tạo/join nhóm và role; **WHERE** src/features/groups/; src/app/; **VERIFY** tách nhóm, kiểm tra quyền trực tiếp và thay membership.
  - [x] **T3:** **WHAT** Nối shell và kiểm tra hành trình; **WHERE** src/app/; overview; shared layout; **VERIFY** hai session độc lập, refresh và logout.

  - **Kết quả**: đăng ký/login/logout/session DB thật; tạo nhóm, thêm thành viên qua email và role kép; kiểm tra quyền server, chặn đổi role/rời khi assignment đã khóa. Static/unit/build, 5 integration và 6 E2E tests đạt; Job sẽ nối assignment lock tại M10.

## Phase 4 — Job workspace và phân công

**Điều kiện kết thúc phase:** Tạo được Job/cặp Annotator–QC/Track; người tạo nhóm có quyền tạo và gán Job.

- [x] **M10 — Job workspace, phân công và Track — hoàn tất 2026-11-09.** [Kế hoạch](plans/m10-project-workspace.md).

  - [x] **T1:** **WHAT** Tạo Job/cặp Annotator–QC/Track; **WHERE** src/features/jobs/; **VERIFY** FK, uniqueness, bounds và phạm vi nhóm.
  - [x] **T2:** **WHAT** Track và bộ mã lỗi; **WHERE** groups; jobs; seed/schema sở hữu; **VERIFY** frame/Track hợp lệ, bộ mã từ dữ liệu; không xây lời nhắc.
  - [x] **T3:** **WHAT** Nối workspace và contract; **WHERE** src/app/; jobs; **VERIFY** dữ liệu thật giữ sau refresh, imports không tạo vòng.

  - **Kết quả**: Job/cặp/Track/ranges/catalog DB thật; owner/cặp có phạm vi xem riêng, chỉ Annotator khai báo Track. 11 unit, 6 integration và 8 E2E tests đạt cùng lint/typecheck/build; chưa có submission/Matrix nghiệp vụ.

## Phase 5 — Vòng phối hợp Annotation–QC

**Điều kiện kết thúc phase:** Hoàn thành gửi → QC → feedback → sửa → gửi kiểm tra lại → QC xác nhận, có log, lưu DB và kiểm chứng bằng HTTP/refetch.

- [x] **M11 — Send to QC, Inbox và thông báo lưu bền vững — hoàn tất 2026-11-09.** [Kế hoạch](plans/m11-submissions-inbox.md).

  - [x] **T1:** **WHAT** Gửi submission nguyên tử; **WHERE** src/features/submissions/; notifications; drizzle/; **VERIFY** range hợp lệ, retry không trùng, rollback toàn bộ.
  - [x] **T2:** **WHAT** Inbox và thông báo qua HTTP; **WHERE** submissions; notifications; src/app/; **VERIFY** đúng người nhận, đọc/phân trang và deep link.
  - [x] **T3:** **WHAT** Contract notification giao dịch; **WHERE** src/features/notifications/; **VERIFY** cursor/version rõ, service không phụ thuộc SSE.

  - **Kết quả**: gửi QC nhiều Track/ranges nguyên tử, idempotency và pending overlap an toàn khi đồng thời; Inbox/đã gửi/notifications/deep link HTTP, cursor/version/replay contract. 13 unit, 9 integration và 10 E2E tests đạt cùng lint/typecheck/build. Chưa có feedback/Matrix DB hoặc SSE.

- [ ] **M12 — Matrix thật, feedback và cập nhật đã sửa — đã xong T1.1, tiếp theo T1.2.** [Kế hoạch](plans/m12-qc-feedback.md).

  - [ ] **T1:** **WHAT** Matrix đọc/lưu dữ liệu theo vùng; **WHERE** src/features/qc-matrix/; src/app/; drizzle/; **VERIFY** sparse cells, payload/index và quyền phạm vi.
  - [ ] **T2:** **WHAT** Mã lỗi, trạng thái và revision; **WHERE** src/features/qc-matrix/; tests/integration/; **VERIFY** nhiều lỗi, Fixed giữ mã cũ, conflict không overwrite.
  - [ ] **T3:** **WHAT** Feedback và vòng sửa lỗi; **WHERE** qc-matrix; submissions; notifications; **VERIFY** hai tài khoản hoàn tất vòng sửa/kiểm tra lại có log, retry an toàn.

## Phase 6 — Realtime và khả năng phục hồi

**Điều kiện kết thúc phase:** Hai chiều SSE đúng người nhận, có tải bù khi ngắt mạng/restart và giới hạn tài nguyên.

- [ ] **M13 — SSE và phục hồi thông báo — đã nối submission.ready; chưa hoàn tất feedback hai chiều.** [Kế hoạch](plans/m13-realtime-recovery.md).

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

Các câu hỏi còn mở chỉ được cập nhật tại [decision log](decisions.md#chưa-chốt--chặn-phần-nghiệp-vụ-liên-quan). Các quyết định tài khoản/membership, bounds/ranges và quyền/mức chi tiết log đã được bổ sung, triển khai tại M09–M11. Workflow feedback/chuyển trạng thái M12 và mục tiêu M13 (10 người/20 tab, p95 ≤ 2 giây) đã được người dùng xác nhận; chưa nghiệm thu triển khai. M08 đã đạt gate kỹ thuật Matrix.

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

## Điều chỉnh workflow phát triển local

DEV1 hoàn tất 2026-11-09: `pnpm dev` chạy Next.js trên host và tự bật/chờ DB Docker; migration là bước `dev:setup` riêng. Phạm vi và bằng chứng ở [DEV1 trong kế hoạch vận hành](plans/m14-mvp-release.md#điều-chỉnh-workflow-dev--yêu-cầu-bổ-sung). Thay đổi này không hoàn tất các gate M12–M14.

## M15 — Nền tảng UI bổ sung theo yêu cầu

[Kế hoạch M15](plans/m15-ui-foundation.md), hoàn tất 2026-11-09, độc lập với M12–M14.

- [x] **T1:** **WHAT** Cài toàn bộ component shadcn được registry hỗ trợ cho `base-nova`; **WHERE** shared UI/hooks, package manifest và lockfile; **VERIFY** đối chiếu registry, imports và static checks.
- [x] **T2:** **WHAT** Ghi quy ước Atomic Design chỉ cho UI dùng chung trong `src/shared`; **WHERE** design system, AGENTS.md và architecture; **VERIFY** đường dẫn, ranh giới và trạng thái triển khai khớp code.
- [x] **T3:** **WHAT** Kiểm tra hồi quy; **WHERE** checks dự án và E2E foundation; **VERIFY** lint, typecheck, test, build, test:e2e và ghi giới hạn.

Kết quả M15: đủ 64 module UI có file trong registry `base-nova`, helpers và dependencies; ghi quy ước Atomic Design áp dụng dần, chỉ trong `src/shared`. Lint/typecheck/build, 13 unit tests và 2 E2E foundation đạt; 14 E2E auth/prototype skip theo cấu hình. UI hiện hữu chưa di chuyển hàng loạt.

## M16 — Sidebar và menu tài khoản

[Kế hoạch M16](plans/m16-sidebar-account.md), hoàn tất 2026-11-09 theo yêu cầu UI bổ sung; giới hạn kiểm chứng ghi trong kế hoạch.

- [x] **T1:** **WHAT** Thu gọn sidebar, menu active và Skeleton; **WHERE** shared layout/molecules và session composition; **VERIFY** desktop/mobile, keyboard và vùng cuộn.
- [x] **T2:** **WHAT** Dropdown tài khoản và đổi mật khẩu; **WHERE** auth hooks/components, route account/password; **VERIFY** schema, session guard và hành trình auth trên DB test.
- [x] **T3:** **WHAT** Kiểm tra hồi quy và cập nhật tài liệu; **WHERE** checks dự án và tài liệu hiện trạng; **VERIFY** ghi đúng checks đã chạy và giới hạn.

## M17 — Chỉnh sửa thông tin cá nhân

[Kế hoạch M17](plans/m17-account-profile.md), hoàn tất 2026-11-09 theo yêu cầu tài khoản bổ sung; phạm vi kiểm chứng ghi trong kế hoạch.

- [x] **T1:** **WHAT** Sửa tên hiển thị, lưu/hủy, phản hồi lỗi và đổi mật khẩu trong các mục đóng/mở; **WHERE** auth components/hooks/schema/server và route account; **VERIFY** kiểm tra client/server, session và lưu bền vững.
- [x] **T2:** **WHAT** Kiểm chứng và cập nhật tài liệu; **WHERE** tests/integration, tests/e2e và tài liệu hiện trạng; **VERIFY** static checks, build và browser trên source hiện tại, ghi giới hạn.

## M18 — Đồng bộ và tinh gọn UI auth

[Kế hoạch M18](plans/m18-auth-ui-cleanup.md), hoàn tất 2026-11-09; giới hạn kiểm chứng ghi trong kế hoạch.

- [x] **T1:** **WHAT** Gom UI lặp, thống nhất form, tách logic đăng nhập và gỡ component không dùng; **WHERE** src/features/auth và CSS auth; **VERIFY** imports, lint/typecheck và unit tests.
- [x] **T2:** **WHAT** Kiểm tra hồi quy và cập nhật tài liệu; **WHERE** E2E auth/profile, architecture và plan; **VERIFY** build nguồn hiện tại, hành trình auth và ảnh giao diện desktop.

## M20 — Chuẩn hóa header và bố cục trang nghiệp vụ

[Kế hoạch M20](plans/m20-page-layout.md), hoàn tất 2026-11-09; phạm vi và giới hạn kiểm chứng ghi trong kế hoạch.

- [x] **T1:** **WHAT** Tạo PageHeader/PageLayout và chuyển 7 màn hình nghiệp vụ; **WHERE** shared components, features và stylesheet; **VERIFY** ranh giới dữ liệu, title 24px và bố cục thống nhất.
- [x] **T2:** **WHAT** Đồng bộ skeleton và tài liệu; **WHERE** PageLoading, design system, architecture và chỉ mục; **VERIFY** đường dẫn và mô tả khớp source.
- [x] **T3:** **WHAT** Kiểm tra hồi quy; **WHERE** pnpm checks và E2E; **VERIFY** build nguồn hiện tại, desktop/mobile và workflow hiện có.


## Bổ sung công cụ phát triển

- [ ] **M19 — Cấu hình sub-agents và hoàn thiện bộ skills — đang triển khai.** [Kế hoạch](plans/m19-agent-skills-setup.md).

  - [x] **T1 (2026-11-09):** **WHAT** Khai báo ba custom roles và smoke bàn giao; **WHERE** `.codex/agents/`, `docs/agents/README.md`; **VERIFY** parse TOML và nhận kết quả native sub-agent; phân biệt tự động phát hiện role với truyền instructions trực tiếp.
  - [ ] **T2:** **WHAT** Cài hai skills Better Auth/Postgres còn thiếu theo nguồn chính thức; **WHERE** `.agents/skills/`, `docs/agents/skills.md`; **VERIFY** revision, frontmatter, references và smoke đọc rules. Hiện bị gateway mạng chặn tải GitHub.

## Bổ sung theo yêu cầu — M21 Dashboard tổng quan minh họa

Kế hoạch: [M21](plans/m21-overview-dashboard.md). Người dùng đã duyệt dữ liệu minh họa và Task = Submission. M21 không thay thứ tự hoặc mức hoàn thành các module nghiệp vụ M07–M14.

- [x] **T1 — UI (Hoàn tất 2026-11-09):** **WHAT** thẻ số người/Job/Task/Group, lọc Group, Recharts và bảng; **WHERE** `src/features/overview/`, manifest và lockfile; **VERIFY** lint/typecheck/build, unit tổng hợp và browser desktop/mobile.
- [x] **T2 — Tài liệu (Hoàn tất 2026-11-09):** **WHAT** ghi rõ phạm vi minh họa và nghĩa Task; **WHERE** yêu cầu, quyết định, kiến trúc và hướng dẫn liên quan; **VERIFY** đối chiếu source và kiểm tra links/diff.

## M22 — Task, Job và phân công trong nhóm

[Kế hoạch M22](plans/m22-task-job-workflow.md), đã triển khai 2026-11-09. Người dùng duyệt giao diện và yêu cầu dừng kiểm thử mở rộng; E2E đầy đủ chưa nghiệm thu, giới hạn ghi trong kế hoạch.

- [x] **T1:** **WHAT** Thêm Task chứa nhiều Job và migration giữ dữ liệu cũ; **WHERE** jobs schema/service, API Task và migration 0009; **VERIFY** DB test backfill, FK khác nhóm, quyền owner/assignment và rollback.
- [ ] **T2:** **WHAT** Trang nhóm chỉ quản lý Task/Job/gán người; thành viên ở trang riêng và dùng form chọn tài khoản chung; **WHERE** groups/jobs components, route members; **VERIFY** E2E desktop/mobile, refresh, keyboard, zoom và checks dự án.

- [x] **M22/T3 — Điều chỉnh form tạo Job (Hoàn tất 2026-11-09):** **WHAT** placeholder, số lượng object/frames và Select shared; **WHERE** jobs form/schema, DTO và migration 0010; **VERIFY** unit chuyển số lượng, DB test lưu/đọc/constraint và E2E desktop/narrow; chi tiết tại [M22](plans/m22-task-job-workflow.md#điều-chỉnh-form-job--2026-11-09).

## M23 — Dialog thành viên và Job được phân công

[Kế hoạch M23](plans/m23-group-members-dialog.md), hoàn tất 2026-11-09 trong phạm vi yêu cầu thành viên; giới hạn E2E toàn bộ và hydration dev được ghi tại kế hoạch. Thay yêu cầu trang thành viên riêng ở M22 bằng dialog.

- [x] **T1:** **WHAT** Chuyển quản lý thành viên sang dialog và bổ sung Job theo quyền; **WHERE** groups UI, GET nhóm và jobs read contract; **VERIFY** mở/đóng giữ URL, thêm người, đổi role trước assignment và danh sách Job đúng scope.
- [x] **T2:** **WHAT** Xác minh khoá loại/rời nhóm sau assignment; **WHERE** membership service, integration và E2E; **VERIFY** Job thật chặn owner xoá và thành viên tự rời, desktop/narrow và checks dự án.

## M24 — Loading dùng chung

[Kế hoạch M24](plans/m24-shared-loading.md), hoàn tất 2026-11-09 theo yêu cầu giao diện loading; giới hạn kiểm chứng ghi trong kế hoạch.

- [x] **T1:** **WHAT** Thay skeleton bố cục cố định bằng biểu tượng tải màu tái sử dụng; **WHERE** shared atoms/molecules/templates và fallback điều hướng; **VERIFY** nhãn trạng thái, hideLabel, reduced motion và hiển thị desktop/mobile.
- [x] **T2:** **WHAT** Kiểm tra hồi quy và đồng bộ tài liệu; **WHERE** pnpm checks, design system và architecture; **VERIFY** static checks, unit, build và E2E nguồn hiện tại.


## M25 — Điều hướng Job trong nhóm và gỡ giao diện cũ

[Kế hoạch M25](plans/m25-job-navigation-reset.md), hoàn tất 2026-11-09 trong phạm vi điều hướng và gỡ UI; lỗi hydration trang nhóm đã sửa và kiểm chứng hồi quy tại phần bổ sung của kế hoạch.

- [x] **T1:** **WHAT** Đưa URL Job vào Group, cập nhật liên kết và gỡ nội dung cũ; **WHERE** app routes/breadcrumbs, jobs và groups UI; **VERIFY** mở từ Groups, chuyển tiếp URL cũ, quay lại Task và nội dung trống.
- [x] **T2:** **WHAT** Cập nhật hành trình kiểm thử và tài liệu; **WHERE** E2E jobs/submissions, architecture và decisions; **VERIFY** lint, typecheck, unit, build và E2E nguồn hiện tại.

## M26 — Ma trận thông tin Job

[Kế hoạch M26](plans/m26-job-matrix.md), hoàn tất 2026-11-09 trong phạm vi chỉ đọc; giới hạn kiểm chứng ghi tại kế hoạch.

- [x] **T1:** **WHAT** Tái sử dụng QC Matrix cho bảng ID/Class/frame và chú giải 12 mã lỗi; **WHERE** jobs components và route Job trong nhóm; **VERIFY** dữ liệu Track/ranges thật, bounds và empty/loading/error.
- [x] **T2:** **WHAT** Kiểm tra và đồng bộ tài liệu; **WHERE** unit, E2E Job và tài liệu hiện trạng; **VERIFY** lint/typecheck/unit/build và browser desktop/narrow từ source hiện tại.

- [x] **M26/T3 (Hoàn tất 2026-11-09):** **WHAT** Mở rộng bảng và cho thử chọn nhiều mã lỗi trong ô; **WHERE** Job workspace và QC Matrix dùng chung; **VERIFY** 200 frame/vùng, nháp qua đổi vùng, hủy/refresh và desktop/mobile; [chi tiết](plans/m26-job-matrix.md#điều-chỉnh-theo-phản-hồi--2026-11-09).

- [x] **M26/T4 (Hoàn tất 2026-11-09):** **WHAT** Padding bảng, mở editor ở ô trống trong nháp và footer cố định; **WHERE** Job/QC Matrix, AppShell và CSS; **VERIFY** click nhiều mã ở ô ngoài range, nháp qua đổi vùng/refresh và footer đứng yên khi cuộn desktop/mobile; [chi tiết](plans/m26-job-matrix.md#sửa-padding-và-thao-tác-ô-trống--2026-11-09).

- [x] **M26/T5 (Hoàn tất 2026-11-09):** **WHAT** Job vừa khung màn hình, chỉ cuộn dữ liệu trong bảng; **WHERE** Job Matrix CSS/chú giải và popup grid; **VERIFY** nhiều Track trên desktop/mobile, outer không overflow và header/footer đứng yên; [chi tiết](plans/m26-job-matrix.md#chỉ-cuộn-trong-bảng--2026-11-09).

- [x] **M26/T6 (Hoàn tất 2026-11-09):** **WHAT** Chú giải ở góc phải, icon điều hướng nhỏ kèm tooltip; **WHERE** Job Matrix toolbar/popover/navigation button; **VERIFY** popover, Escape trả focus, tooltip, desktop/mobile và bố cục không cuộn toàn trang; [chi tiết](plans/m26-job-matrix.md#toolbar-gọn-và-chú-giải-góc-phải--2026-11-09).

## M27 — Tinh gọn feature Jobs — hoàn tất 2026-11-09

[Kế hoạch](plans/m27-jobs-refactor.md).

- [x] **T1:** **WHAT** tách API/form/tương tác, gom constants và bỏ code thừa; **WHERE** `src/features/jobs/`, import consumer; **VERIFY** lint, typecheck, unit và build.
- [x] **T2:** **WHAT** kiểm chứng hồi quy và tài liệu; **WHERE** UI Task/Job/Matrix, docs; **VERIFY** E2E nguồn hiện tại, ghi rõ giới hạn DB test.

## M28 — Action theo phân công Job — hoàn tất 2026-11-09

[Kế hoạch](plans/m28-job-role-actions.md).

- [x] **T1:** **WHAT** quyền/action hoàn thành ID, QC/sửa lỗi và lịch sử; **WHERE** jobs, qc-matrix, activity và API adapters; **VERIFY** contract xác nhận, revision/retry, log nguyên tử và authorization server.
- [x] **T2:** **WHAT** giao diện theo người được gán và kiểm chứng; **WHERE** Job Matrix/hooks, tests; **VERIFY** lint/typecheck/unit/build, integration DB test và E2E desktop/narrow.

- [x] **M28/T3 — Bổ sung feedback lỗi (hoàn tất 2026-11-09):** **WHAT** cảnh báo dễ thấy, ID/frame bị trùng và trạng thái thao tác gần nhất; **WHERE** Job Matrix, HTTP error contract, submission validation; **VERIFY** lint/typecheck/unit/build, conflict integration và E2E desktop/narrow.


## M29 — Ma trận theo số lượng object — hoàn tất 2026-11-09

[Kế hoạch](plans/m29-object-matrix.md).

- [x] **T1:** **WHAT** ID số theo objectCount và giữ dữ liệu cũ; **WHERE** jobs object-page/review contract; **VERIFY** trang 1–50/51–100/101–120, concurrency/quyền và trạng thái gửi QC.
- [x] **T2:** **WHAT** bỏ Class và check cuối hàng; **WHERE** Job Matrix/Grid và tests; **VERIFY** lint/typecheck/unit/build/integration và E2E desktop/narrow.


## M30 — Cuộn tải thêm ID và virtual hóa Matrix — hoàn tất 2026-11-09

[Kế hoạch](plans/m30-matrix-infinite-scroll.md).

- [x] **T1:** **WHAT** thay phân trang ID bằng infinite query và tải theo viewport; **WHERE** jobs model, qc-matrix query/grid; **VERIFY** nối trang đủ ID, không trùng request, giữ dữ liệu khi lỗi và thử lại.
- [x] **T2:** **WHAT** giới hạn DOM hàng/cột và kiểm chứng hồi quy; **WHERE** MatrixGrid, unit/E2E và tài liệu; **VERIFY** số row/cột DOM hữu hạn trên desktop/narrow, workflow QC và pnpm checks.

## M31 — Gom component Jobs theo trách nhiệm — hoàn tất 2026-11-09

[Kế hoạch](plans/m31-jobs-component-folders.md).

- [x] **T1:** **WHAT** gom thư mục và tách các phần UI của Task/form; **WHERE** jobs components, import app và link tài liệu; **VERIFY** lint/typecheck/unit/build và không còn import đường dẫn cũ.
- [x] **T2:** **WHAT** kiểm chứng hồi quy; **WHERE** E2E source hiện tại và tài liệu; **VERIFY** ghi rõ checks đã chạy, kết quả và phạm vi skip.


## M32 — Giảm cập nhật Matrix và làm rõ header

[Kế hoạch](plans/m32-matrix-render-header.md).

- [x] **T1 (2026-11-09):** **WHAT** Giữ cấu hình cột ổn định qua selection, tắt animation hàng và thu ID về 64px; **WHERE** Jobs/QC Matrix hooks/components; **VERIFY** lint/typecheck/unit, role actions desktop/narrow và DOM hữu hạn.
- [x] **T2 (2026-11-09):** **WHAT** Header căn giữa, đường chia cột và xen sắc nhóm 10 frame; **WHERE** matrix columns/theme/CSS và tài liệu; **VERIFY** ảnh desktop/narrow, editor/bàn phím/zoom prototype và production build.

- [x] **M32/T3 — Toolbar action Matrix (2026-11-09):** **WHAT** Đưa gửi/sửa/xác nhận lên header, nút gửi primary có icon/nhãn/số ID, chỉ giữ pending/lỗi/tải thêm ở trên và bỏ nội dung cuối bảng; **WHERE** Jobs Matrix actions/toolbar/status/CSS; **VERIFY** source build, E2E desktop/narrow, icon gửi và grid là phần tử cuối.

## M33 — Giới hạn cập nhật khi hoàn thành ID — hoàn tất 2026-11-09

[Kế hoạch](plans/m33-matrix-checkbox-updates.md).

- [x] **T1:** **WHAT** Giữ identity hàng/ô frame và cấu hình cột, refresh riêng completion, pending trong checkbox; **WHERE** Jobs Matrix rows/hooks/completion/status; **VERIFY** unit identity và browser không thay frame DOM khi tick.
- [x] **T2:** **WHAT** Kiểm chứng và cập nhật tài liệu; **WHERE** unit/E2E, architecture/design/testing; **VERIFY** lint/typecheck/31 unit tests/build, role actions/feedback 4 E2E và Jobs 2 E2E ở lượt trước.

- [x] **M33/T3 (2026-11-09):** **WHAT** Bỏ dòng pending chung, spinner ngay trong nút; **WHERE** Matrix status/actions/navigation button; **VERIFY** static checks/build, 31 unit tests và 4 E2E desktop/narrow, giữ request gửi và so sánh bounding box grid không đổi.


## M34 — Thêm ID và tiến độ Annotation theo frame — hoàn tất 2026-11-09

[Kế hoạch](plans/m34-annotation-progress.md).

- [x] **T1 (2026-11-09):** **WHAT** Lưu tiến độ thưa, thêm ID, gửi QC từng phần và giữ kết quả nhiều lượt; **WHERE** jobs/submissions/qc-matrix, migration 0012; **VERIFY** quyền, revision, ranges, retry, rollback và DB test riêng.
- [x] **T2 (2026-11-09):** **WHAT** Dialog thêm ID/trạng thái ô và checkbox toàn ID; **WHERE** Job Matrix/hooks và tests; **VERIFY** lint/typecheck/unit/build, integration và E2E desktop/narrow từ source mới.


- [x] **M34/T3 (2026-11-09):** **WHAT** Đồng nhất chiều cao/bo góc/icon của action Matrix; **WHERE** Job Matrix CSS và E2E; **VERIFY** lint/typecheck/35 unit/build, đo nút 44px và icon 16px, 2 E2E desktop/narrow và ảnh dark mode.

- [x] **M34/T4 (2026-11-09):** **WHAT** Gom cấu hình action thành mảng và sắp xếp ba nhóm rõ ràng; **WHERE** toolbar action groups, workflow actions và CSS; **VERIFY** lint/typecheck/35 unit/build, E2E thứ tự nhóm/nút gửi/nhãn và ảnh desktop/narrow.


## M35 — Dark mode theo thiết bị

[Kế hoạch](plans/m35-dark-mode.md).

- [x] **T1 (2026-11-09):** **WHAT** Gắn provider mặc định system và popover icon chọn theme; **WHERE** shared provider/molecules, root layout, globals; **VERIFY** đổi theo thiết bị, ghi nhớ lựa chọn, keyboard và hydration desktop/narrow.
- [x] **T2 (2026-11-09):** **WHAT** Đồng bộ palette dashboard/Matrix/editor/legend và kiểm chứng; **WHERE** feature CSS/grid, E2E và tài liệu; **VERIFY** lint/typecheck/unit/build và source E2E, ghi rõ giới hạn ngoài phạm vi.

- [x] **M35/T3 (2026-11-09):** **WHAT** Tinh chỉnh dark theo hướng Notion với charcoal ấm, màu nhấn tiết chế và phân tầng surface; **WHERE** globals CSS và design system; **VERIFY** lint/typecheck/14 unit/build, 4 theme E2E desktop/narrow, ảnh shell/grid và tương phản token; giới hạn dashboard đăng nhập tại kế hoạch.


## M36 — Lịch sử Job cuộn tải thêm

[Kế hoạch](plans/m36-job-activity-feed.md).

- [x] **T1 (2026-11-09):** **WHAT** Header/bộ lọc cố định, item riêng có badge, cursor infinite query và lọc action server; **WHERE** activity schemas/service/hooks/components; **VERIFY** lint/typecheck/unit/build và DB test lọc/cursor/quyền.
- [x] **T2 (2026-11-09):** **WHAT** Kiểm chứng cuộn, lỗi/retry và responsive; **WHERE** role actions E2E và tài liệu; **VERIFY** source E2E desktop/narrow, giữ header và dữ liệu cũ khi tải thêm lỗi.

- [x] **M36/T3 (2026-11-09):** **WHAT** Cân đối bố cục item và tổng kết quả cạnh Select shared; **WHERE** activity API/schema/feed/filter/item; **VERIFY** tổng theo action không đổi qua cursor, static checks/build và E2E desktop/narrow.

- [x] **M36/T4 (2026-11-09):** **WHAT** Lọc theo người kết hợp action; **WHERE** activity API/schema/hooks/filter và tests; **VERIFY** tổ hợp/rỗng/cursor/quyền DB test, E2E desktop/narrow và static checks/build.


## M37 — Phạm vi xuất hiện của object — đã thay thế bởi M39

[Kế hoạch](plans/m37-track-presence.md).

- [x] **T1 (2026-11-09):** **WHAT** API chỉnh ranges theo Annotator/revision, bảo toàn frame đã xử lý và log nguyên tử; **WHERE** jobs service/schema, app adapter và activity; **VERIFY** DB test quyền/scope/retry/cạnh tranh/rollback và gửi đúng phạm vi.
- [ ] **T2:** **WHAT** Dialog nhiều khoảng và completion theo presence; **WHERE** Job Matrix/form/hooks; **VERIFY** unit coverage, E2E desktop/narrow, lint/typecheck/build và hồi quy gửi/QC.

M37/T2: triển khai và 6 E2E desktop/narrow đã đạt; còn kiểm tra build/typecheck toàn workspace sau khi sửa lỗi Overview ngoài phạm vi (demoGroups export), xem kế hoạch.

## M38 — Tổng quan từ database

[Kế hoạch M38](plans/m38-overview-database.md), hoàn tất 2026-11-09.

- [x] **T1 (Hoàn tất 2026-11-09):** **WHAT** Tổng hợp Groups/Jobs/Submissions theo session, loại trùng người; **WHERE** contracts server các feature và `api/overview`; **VERIFY** integration DB test owner/cặp/thu hồi membership, trạng thái submission và số thành viên.
- [x] **T2 (Hoàn tất 2026-11-09):** **WHAT** Thay fixture dashboard bằng query, loading/error/empty và bộ lọc thật; **WHERE** `src/features/overview/`, `tests/e2e/overview.spec.ts`; **VERIFY** lint/typecheck/unit/build và E2E desktop/narrow trên source hiện tại.


## M39 — Đổi trạng thái Annotation trực tiếp

[Kế hoạch](plans/m39-direct-annotation-cells.md).

- [x] **T1 (2026-11-09):** **WHAT** Bỏ dialog/phạm vi thủ công, click/Enter đổi từng frame, giữ chọn tất cả và xếp hàng thao tác; **WHERE** Jobs Matrix/hooks và activity legacy; **VERIFY** frame xen kẽ, hoàn tác, request chậm, gửi đúng frame và quyền QC.
- [x] **T2 (2026-11-09):** **WHAT** Cập nhật kiểm thử/tài liệu và kiểm chứng hồi quy; **WHERE** unit/integration/E2E; **VERIFY** lint/typecheck/unit/build, E2E source desktop/narrow và integration DB test.


## M40 — Trang tài khoản độc lập

[Kế hoạch](plans/m40-standalone-auth.md).

- [x] **T1 (2026-11-09):** **WHAT** Tách AppShell vào workspace, tạo SplitLayout và AuthLayout nhận children; **WHERE** shared templates, app layouts/routes và auth; **VERIFY** URL cũ, full viewport/50–50, form Field/Controller, validation và responsive.
- [x] **T2 (2026-11-09):** **WHAT** Kiểm chứng và cập nhật tài liệu; **WHERE** foundation/theme E2E và tài liệu kiến trúc; **VERIFY** lint/typecheck/14 unit/build đạt, 8 source E2E desktop/narrow đạt; 30 bài DB/prototype bỏ qua theo cấu hình.

- [x] **M40/T3 (2026-11-09):** **WHAT** Chuyển layout/auth sang Tailwind và ghi quy định styling cho agents; **WHERE** shared SplitLayout, auth components, AGENTS.md; **VERIFY** không còn stylesheet riêng/import CSS, lint/typecheck/14 unit/build và 8 source E2E đạt.

## M41 — Thông báo trên header

[Kế hoạch](plans/m41-header-notifications.md).

- [x] **T1 (2026-11-10):** **WHAT** Chuyển thông báo từ sidebar lên chuông header, thêm badge chưa đọc và item gọn với icon check; **WHERE** app composition, AppShell slot và notifications components/hooks; **VERIFY** desktop/narrow, Escape/focus, trạng thái đọc và hydration.
- [x] **T2 (2026-11-10):** **WHAT** Nối trang khi cuộn, giữ item khi lỗi và tổng chưa đọc đúng phạm vi quyền; **WHERE** notifications service/schema/query và tests; **VERIFY** lint/typecheck/14 unit/build đạt, 15 integration DB test đạt, 4 E2E notification/submission desktop/narrow đạt sau sửa cuối. Foundation/theme đã đạt ở lượt trước; 2 prototype bỏ qua có chủ đích. Chưa có SSE; chi tiết giới hạn tại kế hoạch.

- [x] **M41/T3 (2026-11-10):** **WHAT** Bổ sung ngữ cảnh Job/Task/nhóm và Annotator/QC vào từng thông báo; **WHERE** app notification orchestration, submissions read contract, notifications DTO/item; **VERIFY** lint/typecheck/14 unit/build, 16 integration, 2 submission E2E DB thật và 2 notification E2E fixture desktop/narrow đạt; nhánh Cần sửa chưa có workflow phát sinh thật, xem kế hoạch.


## M43 — Làm sạch layout workspace

[Kế hoạch M43](plans/m43-workspace-layout-cleanup.md), theo yêu cầu ngày 2026-11-15.

- [x] **T1 (2026-11-15):** **WHAT** Gom layout dùng chung và bỏ CSS Job điều khiển ancestor; **WHERE** app workspace adapter, shared shell/templates/header và CSS legacy; **VERIFY** lint/typecheck/unit/build và ranh giới app → shared.
- [x] **T2 (2026-11-15):** **WHAT** Chặn hồi quy layout khi điều hướng khỏi Job; **WHERE** tests/e2e/workspace-layout.spec.ts và tài liệu; **VERIFY** Activity giữ Job ẩn, Back/Forward, vùng cuộn/header/footer và desktop/narrow.

- [x] **M43/T3 (2026-11-15):** **WHAT** Chuyển tài khoản lên header và tăng chữ/nội dung footer theo yêu cầu; **WHERE** app session-account/navigation, shared AppShell và auth UserDropdown; **VERIFY** header-account/foundation/Job E2E desktop/narrow, Escape/focus, đăng xuất, zoom và checks tĩnh/build.

- [x] **M43/T4 (2026-11-15):** **WHAT** Cho Matrix phủ phần chiều cao/ngang còn trống; **WHERE** qc-matrix grid/columns, Job workspace và E2E matrix-layout; **VERIFY** viewport 2400×1400, 20 frame/50 ID, resize/sidebar, cuộn riêng và checks tĩnh/build.

## M44 — Ghi chú ID, cấu hình batch và tiến độ Job

[Kế hoạch M44](plans/m44-matrix-notes-progress.md), theo yêu cầu và xác nhận ngày 2026-11-15.

- [x] **T1 (2026-11-15):** **WHAT** Hai ghi chú theo ID/vai trò và tiến độ toàn Job; **WHERE** jobs schema/services, API và contract QC Matrix; **VERIFY** DB test quyền/revision/retry/rollback, lazy IDs, phân trang và phạm vi lớn.
- [x] **T2 (2026-11-15):** **WHAT** Cột ghi chú, progress annotation và nhãn batch rõ ràng; **WHERE** Job Matrix, toolbar và dialog; **VERIFY** desktop/narrow với hai session, lưu/refresh/conflict và hồi quy gửi QC.
- [x] **T3 (2026-11-15):** **WHAT** Đồng bộ tài liệu và kiểm chứng; **WHERE** architecture/testing/plan; **VERIFY** lint/typecheck/unit/build, integration và E2E liên quan.

Kết quả: lint/typecheck, 16 unit, build, 19 integration và 10 E2E desktop/narrow liên quan đạt. Migration 0013 đã áp dụng local; không xác nhận toàn bộ suite E2E ngoài phạm vi M44.

- [x] **M44/T4 (2026-11-15):** **WHAT** Chuyển progress sang bên phải header Job; **WHERE** Job workspace/PageHeader actions và Matrix model dùng chung; **VERIFY** lint/typecheck/16 unit/build, 2 layout E2E và 2 note/progress E2E desktop/narrow đạt.

- [x] **M44/T5 (2026-11-15):** **WHAT** Thiết kế lại progress header với số ID nổi bật, badge và thanh bo tròn; **WHERE** JobAnnotationProgress; **VERIFY** lint/typecheck/unit/build, 2 layout E2E và 2 note/progress E2E desktop/narrow, ảnh sáng/tối.

- [x] **M44/T6 (2026-11-15):** **WHAT** Cân đối progress với header và chia bốn chặng 25% có màu/mốc/trạng thái; **WHERE** JobAnnotationProgress và Job workspace; **VERIFY** lint/typecheck/16 unit/build, layout và note/progress desktop/narrow đạt, ảnh dark.

- [x] **M44/T7 (2026-11-15):** **WHAT** Nút tiến độ một dòng trung tính, bấm xem phần trăm/ID đã xong và còn lại; **WHERE** JobAnnotationProgress; **VERIFY** lint/typecheck/16 unit/build và 4 E2E desktop/narrow, popover 0/50%, Escape/focus và ảnh sáng/tối.

- [x] **M44/T8 (2026-11-15):** **WHAT** Đọc ghi chú đầy đủ và sửa tại ô, giảm nút lặp; **WHERE** cột ghi chú/editor/hook Job Matrix; **VERIFY** lint/typecheck/unit/build, 4 E2E ghi chú/layout desktop/narrow đạt, xuống dòng/quyền/phím tắt/conflict, nháp qua virtualization và ảnh sáng/tối; chạy lại 2 E2E ghi chú sau assertion toàn ô nằm trong viewport.

- [x] **M44/T9 (2026-11-15):** **WHAT** Làm lại hình thức ghi chú: ô trống sạch, editor gọn, ghim phải theo viewport; **WHERE** cột/editor/footer Job Matrix; **VERIFY** ảnh bảng 50 ID với hai vai trò và editor sáng/tối; lint/typecheck/16 unit/build, 4 E2E ghi chú/layout desktop/narrow đạt; chạy lại desktop layout kiểm tra hàng trống ≤34px và font 400 đạt.

- [x] **M44/T10 (2026-11-15):** **WHAT** Ghi chú input tự lưu 700ms không action/trạng thái lưu, kéo kích thước hàng/cột; **WHERE** note store/hook/input, service revision ACK và QC Matrix sizing/columns; **VERIFY** 22 unit debounce/queue/retry/conflict, DB integration notes revision/idempotency, autosave và layout E2E desktop/narrow đạt; kiểm tra giữ kích thước qua save/refetch, lint/typecheck/build và ảnh đạt.

- [x] **M44/T11 (2026-11-15):** **WHAT** Bỏ tích hoàn thành khi còn chờ gửi, giữ phần đã gửi QC; **WHERE** completion column/useTrackActions; **VERIFY** 2 E2E chọn/bỏ/chọn lại desktop/narrow đạt, reload, mixed sent/ready và khóa khi gửi hết; 2 note/progress E2E hồi quy đạt, lint/typecheck/22 unit/build và integration annotation-progress đạt.
