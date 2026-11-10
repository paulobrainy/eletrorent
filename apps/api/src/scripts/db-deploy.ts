import path from "node:path";
import { spawnSync } from "node:child_process";
import dotenv from "dotenv";
import { assertDatabaseTarget, assertMigrateAllowed, resolveAppEnv } from "../lib/databaseTarget";

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const databaseUrl = process.env.DATABASE_URL ?? "";
if (!databaseUrl) {
  console.error("DATABASE_URL é obrigatória.");
  process.exit(1);
}

const nodeEnv = process.env.NODE_ENV ?? "development";
const appEnv = resolveAppEnv(process.env.APP_ENV, nodeEnv);
const target = assertDatabaseTarget(appEnv, nodeEnv, databaseUrl);
const onRailway = Boolean(process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_ENVIRONMENT_NAME);

assertMigrateAllowed({
  appEnv,
  schema: target.schema,
  onRailway,
  confirmProduction: process.env.CONFIRM_PRODUCTION === "sim",
});

console.log(`Migrando ambiente ${appEnv}, schema ${target.schema}.`);

const result = spawnSync("npx", ["prisma", "migrate", "deploy"], {
  cwd: path.resolve(__dirname, "../.."),
  stdio: "inherit",
  shell: process.platform === "win32",
  env: process.env,
});

process.exit(result.status ?? 1);
