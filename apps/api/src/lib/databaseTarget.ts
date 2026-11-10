export const APP_ENVS = ["local", "development", "production"] as const;

export type AppEnv = (typeof APP_ENVS)[number];

const LOOPBACK = new Set(["localhost", "127.0.0.1", "::1"]);

const SCHEMA_BY_ENV: Record<AppEnv, string> = {
  local: "public",
  development: "dev",
  production: "work",
};

export function resolveAppEnv(appEnv: string | undefined, nodeEnv: string | undefined): AppEnv {
  if (appEnv === undefined || appEnv === "") {
    return nodeEnv === "production" ? "production" : "local";
  }
  if (appEnv === "local" || appEnv === "development" || appEnv === "production") return appEnv;
  throw new Error("APP_ENV precisa ser local, development ou production.");
}

export function readDatabaseTarget(databaseUrl: string): { host: string; schema: string } {
  let url: URL;
  try {
    url = new URL(databaseUrl);
  } catch {
    throw new Error("DATABASE_URL não é uma URL válida.");
  }
  const schema = url.searchParams.get("schema") || "public";
  if (!url.hostname) throw new Error("DATABASE_URL não informa o host.");
  return { host: url.hostname, schema };
}

export function assertDatabaseTarget(
  appEnv: AppEnv,
  nodeEnv: string,
  databaseUrl: string,
): { host: string; schema: string } {
  const target = readDatabaseTarget(databaseUrl);
  const expectedSchema = SCHEMA_BY_ENV[appEnv];
  const loopback = LOOPBACK.has(target.host);

  if (appEnv === "local") {
    if (nodeEnv === "production") {
      throw new Error("APP_ENV=local não aceita NODE_ENV=production.");
    }
    if (!loopback) {
      throw new Error(
        "APP_ENV=local só aceita banco em localhost. O desenvolvimento do dia a dia usa APP_ENV=development e schema=dev. Produção usa APP_ENV=production e schema=work.",
      );
    }
  } else if (loopback) {
    throw new Error(`APP_ENV=${appEnv} não aceita banco em localhost.`);
  } else if (appEnv === "production" && nodeEnv !== "production") {
    throw new Error("APP_ENV=production exige NODE_ENV=production.");
  }

  if (target.schema !== expectedSchema) {
    throw new Error(`APP_ENV=${appEnv} exige schema=${expectedSchema}. A URL está com schema=${target.schema}.`);
  }

  return target;
}

export function assertStructureChangeAllowed(schema: string): void {
  if (schema === "work") {
    throw new Error(
      "A mudança de estrutura não é criada no schema work. Crie a migração no schema dev. A produção recebe só esse arquivo no deploy, sem as linhas de teste.",
    );
  }
}

export function assertMigrateAllowed(input: {
  appEnv: AppEnv;
  schema: string;
  onRailway: boolean;
  confirmProduction: boolean;
}): void {
  if (input.schema !== "work") return;
  if (input.appEnv === "production" && (input.onRailway || input.confirmProduction)) return;
  throw new Error(
    "Migrar o schema work exige o deploy no Railway com APP_ENV=production, ou CONFIRM_PRODUCTION=sim nesta máquina.",
  );
}
