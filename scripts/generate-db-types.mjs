import { spawnSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outputPath = resolve(repositoryRoot, "packages/database/src/database.types.ts");
const command = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const result = spawnSync(command, [
  "exec", "supabase", "gen", "types", "typescript", "--linked", "--schema", "public",
], { cwd: repositoryRoot, encoding: "utf8", shell: process.platform === "win32" });

if (result.error) throw new Error("Unable to start Supabase CLI: " + result.error.message);
if (result.status !== 0) { process.stderr.write(result.stderr ?? ""); process.exit(result.status ?? 1); }
if (!result.stdout?.trim()) throw new Error("Supabase CLI returned no types. Confirm that the Development project is linked and reachable.");
await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, result.stdout, "utf8");
process.stdout.write("Generated linked Supabase database types: " + outputPath + "\n");
