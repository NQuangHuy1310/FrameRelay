import { mkdir, writeFile, unlink, rmdir, cp, rm } from "node:fs/promises";
import { spawn, type ChildProcess } from "node:child_process";

// This disposable adapter is created only for explicit prototype verification.
const directory = new URL("../src/app/matrix-prototype/", import.meta.url);
const route = new URL("page.tsx", directory);
const source =
  'import { MatrixPrototypePage } from "@/features/qc-matrix/prototype/prototype-page";\nexport default MatrixPrototypePage;\n';
await mkdir(directory, { recursive: true });
await writeFile(route, source, { flag: "wx" });
let child: ChildProcess | undefined;
let stopping = false;
async function cleanup() {
  await unlink(route);
  await rmdir(directory);
  if (process.env.MATRIX_PRODUCTION !== "1") {
    await rm(new URL("../.next/dev/types", import.meta.url), {
      recursive: true,
      force: true,
    });
  }
}
async function stop() {
  if (stopping) return;
  stopping = true;
  child?.kill("SIGTERM");
  await cleanup();
  process.exit(0);
}
process.on("SIGTERM", () => {
  void stop();
});
process.on("SIGINT", () => {
  void stop();
});
function run(args: string[], executable = "pnpm", environment = process.env) {
  return new Promise<number>((resolve, reject) => {
    child = spawn(executable, args, { stdio: "inherit", env: environment });
    child.on("error", reject);
    child.on("exit", (code) => resolve(code ?? 1));
  });
}
try {
  if (process.env.MATRIX_PRODUCTION === "1" && (await run(["build"])) !== 0) {
    process.exitCode = 1;
  } else {
    if (process.env.MATRIX_PRODUCTION === "1") {
      await cp(
        new URL("../.next/static", import.meta.url),
        new URL("../.next/standalone/.next/static", import.meta.url),
        { recursive: true },
      );
      await cp(
        new URL("../public", import.meta.url),
        new URL("../.next/standalone/public", import.meta.url),
        { recursive: true },
      );
      process.exitCode = await run(
        [".next/standalone/server.js"],
        process.execPath,
        { ...process.env, HOSTNAME: "127.0.0.1", PORT: "3108" },
      );
    } else {
      process.exitCode = await run([
        "dev:next",
        "--hostname",
        "127.0.0.1",
        "--port",
        "3108",
      ]);
    }
  }
} finally {
  if (!stopping) await cleanup();
}
