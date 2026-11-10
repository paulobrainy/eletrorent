import { createApp } from "./app";
import { env } from "./env";
import { expireUnsignedContracts } from "./services/contracts";

const app = createApp();

app.listen(env.PORT, "0.0.0.0", () => {
  console.log(`EletroRent API em http://localhost:${env.PORT} (ambiente ${env.APP_ENV}, schema ${env.DATABASE_SCHEMA})`);
  setInterval(() => {
    void expireUnsignedContracts().catch((error) => {
      console.error("Falha ao encerrar contratos com assinatura vencida.", error);
    });
  }, 15_000).unref();
});
