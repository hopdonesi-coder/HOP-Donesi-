import { spawnSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outputPath = resolve(
  repositoryRoot,
  "packages/database/src/database.types.ts",
);

const command = process.platform === "win32" ? "npx.cmd" : "npx";
const result = spawnSync(
  command,
  [
    "--yes",
    "supabase",
    "gen",
    "types",
    "typescript",
    "--local",
    "--schema",
    "public",
  ],
  {
    cwd: repositoryRoot,
    encoding: "utf8",
    shell: process.platform === "win32",
  },
);

if (result.error) {
  throw new Error(
    "Unable to start Supabase CLI: " +
      result.error.message +
      ". Check that Node.js/npm is installed.",
  );
}

if (result.status !== 0) {
  process.stderr.write(result.stderr ?? "");
  process.exit(result.status ?? 1);
}

if (!result.stdout?.trim()) {
  throw new Error(
    "Supabase CLI returned no TypeScript output. Start the local stack and apply migrations first.",
  );
}

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, result.stdout, "utf8");
process.stdout.write(
  "Generated database types: " +
    outputPath.replace(repositoryRoot + "/", "") +
    "\n",
);
