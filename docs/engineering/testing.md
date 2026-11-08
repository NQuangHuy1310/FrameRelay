# Kiểm thử foundation

- `pnpm lint`, `pnpm typecheck`, `pnpm build`: static checks và production output.
- `pnpm test`: Vitest kiểm tra boundary môi trường (URL PostgreSQL và secret), không chạy integration ngầm.
- `pnpm test:e2e`: Playwright Chromium desktop và viewport hẹp, kiểm tra skip link, anchor, không tràn ngang, không pageerror/CDN request. Mặc định tự chạy dev server.
- Với production: `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3000 pnpm test:e2e` sau `docker compose up -d`.
- `docker compose -f compose.test.yaml up -d --wait`, rồi `TEST_DATABASE_URL=postgresql://framerelay_test:test_only_password@127.0.0.1:5433/framerelay_test pnpm test:integration`: migration lặp lại, uniqueness và roundtrip PostgreSQL thật. Từ chối URL trùng DB dev hoặc tên DB không có `test`.
- Không tạo test nghiệp vụ khi chưa có nghiệp vụ. Khi triển khai auth/realtime phải bổ sung hai tài khoản, tách nhóm, reconnect, retry và conflict revision theo kế hoạch.

## Vị trí tests

Unit tests theo feature đặt cạnh module dưới `src/features/`; tests shared có thể đặt cạnh module dưới `src/shared/`. Vitest nhận các file `*.test.ts` tại hai cây này cùng tests foundation trong `tests/`. Các file test TSX chỉ thêm khi cần và có môi trường React phù hợp. Integration tests liên quan DB giữ trong [tests/integration](../../tests/integration/database.test.ts); browser tests trong [tests/e2e](../../tests/e2e/foundation.spec.ts).
