import { createApp } from "./app";
import { env } from "./env";
import { expireUnsignedContracts } from "./services/contracts";

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`EletroRent API em http://localhost:${env.PORT}`);
  setInterval(() => {
    void expireUnsignedContracts().catch((error) => {
      console.error("Falha ao encerrar contratos com assinatura vencida.", error);
    });
  }, 15_000).unref();
});
