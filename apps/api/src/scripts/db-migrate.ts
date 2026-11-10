import path from "node:path";
import { spawnSync } from "node:child_process";
import dotenv from "dotenv";
import { assertDatabaseTarget, assertStructureChangeAllowed, resolveAppEnv } from "../lib/databaseTarget";

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const databaseUrl = process.env.DATABASE_URL ?? "";
if (!databaseUrl) {
  console.error("DATABASE_URL é obrigatória.");
  process.exit(1);
}

const nodeEnv = process.env.NODE_ENV ?? "development";
const appEnv = resolveAppEnv(process.env.APP_ENV, nodeEnv);
const target = assertDatabaseTarget(appEnv, nodeEnv, databaseUrl);
assertStructureChangeAllowed(target.schema);

console.log(`Criando migração no schema ${target.schema}.`);
console.log("O arquivo descreve a estrutura. As linhas já gravadas nesse schema não entram nele.");
console.log("A produção aplica esse arquivo no schema work no próximo deploy.");

const result = spawnSync("npx", ["prisma", "migrate", "dev"], {
  cwd: path.resolve(__dirname, "../.."),
  stdio: "inherit",
  shell: process.platform === "win32",
  env: process.env,
});

process.exit(result.status ?? 1);
