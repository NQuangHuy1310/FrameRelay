import { mkdir, writeFile, unlink, rmdir, rm } from "node:fs/promises";
import { spawn } from "node:child_process";

// The fixture route exists only while this explicit preview process is running.
const directory = new URL("../src/app/work-queue-prototype/", import.meta.url);
const route = new URL("page.tsx", directory);
await mkdir(directory, { recursive: true });
await writeFile(
  route,
  'import { WorkQueuePrototypePage } from "@/features/submissions/prototype/prototype-page";\nexport default WorkQueuePrototypePage;\n',
  { flag: "wx" },
);
const child = spawn(
  "pnpm",
  ["dev:next", "--hostname", "127.0.0.1", "--port", "3110"],
  {
    stdio: "inherit",
    env: { ...process.env, FRAMERELAY_E2E: "1" },
  },
);
let cleanupTask: Promise<void> | undefined;
function cleanup() {
  return (cleanupTask ??= (async () => {
    await unlink(route);
    await rmdir(directory);
    await rm(new URL("../.next-e2e/dev/types", import.meta.url), {
      recursive: true,
      force: true,
    });
  })());
}
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    child.kill(signal);
  });
}
try {
  process.exitCode = await new Promise<number>((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (code) => resolve(code ?? 1));
  });
} finally {
  await cleanup();
}
