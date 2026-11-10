# Decisões

Cada registro é um comportamento durável visto no código ou no `README.md`. A data em que alguém escolheu isso não está no repositório. O código observado está no commit `7005b66`. `docs/PRODUCAO.md` passou a existir na branch `publicar_app`; os registros abaixo não o usaram como fonte.

Quando não existe comparação de alternativas no repositório, isso é dito no campo correspondente. Nenhuma justificativa foi completada por inferência.

## Registro de decisão

- **Identificador:** ADR-001
- **Data:** não registrada
- **Status:** vigente no código
- **Contexto:** O `package.json` da raiz declara workspaces `apps/*` e `packages/*`.
- **Decisão:** Três pacotes privados: `@eletrorent/web`, `@eletrorent/api` e `@eletrorent/shared`. O pacote compartilhado exporta TypeScript-fonte (`packages/shared/src/index.ts`) com esquemas Zod e funções de documento, telefone, dinheiro, data e rótulo.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** A página e a rota validam o mesmo esquema. `npm run typecheck` percorre os três pacotes.

## Registro de decisão

- **Identificador:** ADR-002
- **Data:** não registrada
- **Status:** vigente no código
- **Contexto:** `apps/api/prisma/schema.prisma` usa `provider = "postgresql"`. Existe uma migração inicial.
- **Decisão:** PostgreSQL via Prisma. Desenvolvimento documenta Docker Compose na porta 5432 e, no `README.md`, Postgres embutido na 5433 quando o Docker não sobe.
- **Alternativas consideradas:** não há registro de outro banco. O README registra o embutido como alternativa operacional ao Docker.
- **Consequências:** O Compose sobe Postgres 16. `npm run db:deploy` aplica as migrações. A senha do Compose fica restrita à máquina local pelo comentário de `docker-compose.yml`. `docs/PRODUCAO.md`, na branch `publicar_app`, descreve o banco de produção como o Session pooler do Supabase. Nenhum projeto foi ligado nesta sessão.

## Registro de decisão

- **Identificador:** ADR-003
- **Data:** não registrada
- **Status:** vigente no código
- **Contexto:** `signToken` em `apps/api/src/lib/auth.ts` gera JWT de 12 horas. O login grava o cookie `eletrorent_session`.
- **Decisão:** Sessão em cookie `httpOnly`, `SameSite=lax`, `Secure` conforme `COOKIE_SECURE`. O frontend não guarda token em `localStorage`. Em desenvolvimento o proxy do Vite coloca `/api` na mesma origem do painel.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** Um token deixa de passar em `jwt.verify` se `JWT_SECRET` mudar. O link de assinatura e o CORS usam `APP_PUBLIC_URL`. Em produção, o cookie `Secure` depende de `COOKIE_SECURE`.

## Registro de decisão

- **Identificador:** ADR-004
- **Data:** não registrada
- **Status:** vigente no código
- **Contexto:** Campos `dailyRateCents` e `depositCents`. Conversão em `packages/shared/src/money.ts`.
- **Decisão:** Valores persistidos e validados como inteiros em centavos. A formatação `pt-BR` em reais fica na função `formatBRL`.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** O total previsto da locação é dias vezes a diária. A caução é exibida à parte e não entra nessa multiplicação.

## Registro de decisão

- **Identificador:** ADR-005
- **Data:** não registrada
- **Status:** vigente no código
- **Contexto:** `rentalDays` é usada no esquema do contrato, na listagem, no painel, no formulário e no texto.
- **Decisão:** O período é a diferença de datas `YYYY-MM-DD` à meia-noite UTC. Devolução anterior é inválida. O mesmo dia conta 1. A data de devolução não acrescenta diária.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** A frase correspondente está no formulário de nova locação e no texto gerado por `contractText.ts`.

## Registro de decisão

- **Identificador:** ADR-006
- **Data:** não registrada
- **Status:** vigente no código
- **Contexto:** `issueContract` grava snapshot, hash, locatário, token e expiração. `signContract` recalcula o hash.
- **Decisão:** O link público mostra o texto já gravado. A assinatura falha se o hash divergir, se nome ou CPF não baterem com o locatário congelado, ou se o token expirou. Uma nova emissão substitui o token e o texto.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** Mudança posterior no cadastro do cliente não reescreve um snapshot já emitido. A observação interna não entra em `renderContractText`.

## Registro de decisão

- **Identificador:** ADR-007
- **Data:** não registrada
- **Status:** vigente no código e no README
- **Contexto:** O `README.md` diz que a assinatura é eletrônica simples e não substitui certificado ICP-Brasil.
- **Decisão:** A assinatura guarda PNG, nome, CPF, data, IP, user-agent e o hash do texto. Não há integração com certificado.
- **Alternativas consideradas:** não há registro de outro mecanismo no repositório. O código não contém provedor ICP-Brasil.
- **Consequências:** O token de 32 bytes é a credencial de acesso àquele contrato enquanto for válido.

## Registro de decisão

- **Identificador:** ADR-008
- **Data:** não registrada
- **Status:** vigente no código
- **Contexto:** Comentário de `apps/api/.env.example` e a frase do `README.md`: sem credenciais, nada é marcado como enviado.
- **Decisão:** Sem `WHATSAPP_TOKEN` ou `WHATSAPP_PHONE_NUMBER_ID`, nenhuma mensagem é enviada e o registro fica `NOT_CONFIGURED`. Erro da Meta ou de rede fica `FAILED`. `SENT` só após HTTP de sucesso.
- **Alternativas consideradas:** não há outro provedor de mensagem no repositório.
- **Consequências:** As credenciais não ficam em `StoreProfile`. A tela de configurações só informa se as duas variáveis estão preenchidas.

## Registro de decisão

- **Identificador:** ADR-009
- **Data:** não registrada
- **Status:** vigente no código
- **Contexto:** `StoreProfile` com id `default`. Emissão chama `profileIsComplete`.
- **Decisão:** Razão social, nome fantasia, CNPJ, endereço, cidade e telefone vivem nesse registro. Sem eles válidos, a emissão responde 409 `PROFILE_INCOMPLETE` e não grava snapshot. Só `ADMIN` faz `PUT /api/settings`.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** Atendente abre Configurações e não salva. O primeiro `getStoreProfile` cria nome fantasia `ELETRORENT` e o restante vazio.

## Registro de decisão

- **Identificador:** ADR-010
- **Data:** não registrada
- **Status:** vigente no código
- **Contexto:** `createApp` em `apps/api/src/app.ts` serve `apps/web/dist` quando `index.html` existe. `npm start` sobe só o processo da API.
- **Decisão:** Desenvolvimento separa Vite (5173) e API (3333) com proxy. Produção entrega o frontend compilado pela mesma porta da API.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** Sem o build do web, o processo sobe apenas `/api`. O proxy de produção precisa encaminhar o domínio inteiro.

## Registro de decisão

- **Identificador:** ADR-011
- **Data:** não registrada
- **Status:** vigente no código
- **Contexto:** Enum `Role` e a contagem em `apps/api/src/routes/employees.ts`.
- **Decisão:** `ADMIN` gere equipe e dados da loja. `ATTENDANT` opera clientes, motos e contratos. A loja não fica sem um administrador ativo.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** Não há papel de cliente. A página pública não usa sessão de funcionário. O papel `GERENTE` e a exclusão de funcionário estão no ADR-014 e entraram em `main` pelo PR #2 (`534baee`).

## Registro de decisão

- **Identificador:** ADR-012
- **Data:** não registrada
- **Status:** vigente no código
- **Contexto:** `createContract` muda a moto para `RESERVED` na mesma transação em que cria o `DRAFT`. `signContract` muda para `RENTED`. `completeContract` e `cancelContract` devolvem a moto para `AVAILABLE` quando ela está reservada ou locada.
- **Decisão:** A disponibilidade da moto acompanhada de contrato aberto é efeito do contrato, não um status livre no formulário.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** `PATCH` da moto recusa trocar status enquanto ele for `RESERVED` ou `RENTED`. Manutenção e inativa continuam escolhidas pela equipe quando a moto não está presa a esse fluxo.

## Registro de decisão

- **Identificador:** ADR-013
- **Data:** 2026-11-07
- **Status:** o cartão está em `main` pelo PR #1 (`34a6269`). A troca do valor de roubo entrou em `main` pelo PR #2 (`534baee`). Na branch `ajustes_diversos`, sem commit, o nome fixo do cabeçalho passou a `EletroRent Locações` (ADR-026).
- **Contexto:** A tela de contrato e a página pública passaram a montar o documento em `ContractSheet`. A emissão grava o texto de `contractSheetPlainText`.
- **Decisão:** O cabeçalho do documento usa o nome fixo `Eletrorent Locações`. O cartão tem largura máxima de 600px. Na branch `ajustes_gerais`, a frase de roubo, furto ou perda total usa `formatBRL` do `assetValueCents` da moto.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** Um link emitido com o texto anterior não casa com o documento novo. A página pública pede outro link nesse caso. O detalhe avisa para gerar o link de novo.

## Registro de decisão

- **Identificador:** ADR-014
- **Data:** 2026-11-07
- **Status:** vigente em `main` pelo PR #2 (`534baee`)
- **Contexto:** A equipe passou a ter o papel `GERENTE`, além de `ADMIN` e `ATTENDANT`.
- **Decisão:** Administrador vê todos e cria qualquer papel. Gerente vê gerentes e atendentes, não vê administrador e não cria administrador. Atendente vê só o próprio cadastro e não cria acesso. Administrador e gerente excluem funcionário que não abriu contrato, nunca a si mesmos, e nunca o último administrador ativo.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** Quem já abriu contrato não é excluído. O acesso dele pode ser desativado.

## Registro de decisão

- **Identificador:** ADR-015
- **Data:** 2026-11-07
- **Status:** vigente em `main` pelo PR #2 (`534baee`). A hora adicional do pacote está no ADR-021 e ainda não foi commitada.
- **Contexto:** A locação passou a escolher pacote de horas ou de diárias.
- **Decisão:** Pacote de horas guarda duração e valor fechado. Pacote de diárias guarda a faixa 1, 2 ou 3 ou mais e o preço de uma diária. Só existe um pacote por faixa. Na diária, o total é dias vezes esse preço. Nas horas, o total é o valor do pacote. O valor da tela só é preenchido depois da escolha do pacote. Na diária, `startTime` e `endTime` recebem a hora local do servidor no momento da criação.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** Contrato por horas e por diária compartilham `dailyRateCents`. O significado muda conforme `billingMode`.

## Registro de decisão

- **Identificador:** ADR-016
- **Data:** 2026-11-08
- **Status:** vigente em `main` pelo PR #3 (`93afc80`)
- **Contexto:** O link de assinatura passou a ter um prazo curto, separado de `tokenExpiresAt`.
- **Decisão:** Na emissão, `signatureDueAt` fica dez minutos à frente. Sem assinatura nesse prazo, o contrato vai para `CANCELLED` com o motivo "O tempo de 10 minutos para assinatura expirou e o contrato não foi assinado." O token público permanece. A moto reservada volta a disponível se nenhum outro contrato aberto a segura.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** Um link emitido antes desta coluna, com `signatureDueAt` nulo, não é cancelado por esse prazo. Gerar outro link reinicia os dez minutos.

## Registro de decisão

- **Identificador:** ADR-017
- **Data:** 2026-11-08
- **Status:** o farol está em `main` pelo PR #3 (`93afc80`). A frase de listar só `ACTIVE` foi substituída na branch `ajustes_gerais_3`, ainda sem commit, pelo ADR-020.
- **Contexto:** A lista de contratos, o detalhe e o painel mostram o status do contrato.
- **Decisão:** O farol usa amarelo para rascunho, âmbar para aguardando assinatura, verde para em locação, verde para devolvida e vermelho para cancelada. No merge do PR #3, o painel listava somente contratos `ACTIVE`.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** Motos, equipe e mensagens de WhatsApp continuam com a pílula anterior.

## Registro de decisão

- **Identificador:** ADR-018
- **Data:** 2026-11-08
- **Status:** vigente em `main` pelo PR #3 (`93afc80`)
- **Contexto:** A alteração de senha na equipe era um campo opcional, sem a senha atual.
- **Decisão:** A troca abre um popup e exige a senha atual daquele acesso mais a nova senha repetida. Qualquer papel pode trocar a própria senha. Atendente não altera papel nem acesso ativo.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** Senha atual incorreta responde 422 e não grava hash novo. Campos em branco no cartão de dados não trocam a senha.

## Registro de decisão

- **Identificador:** ADR-019
- **Data:** 2026-11-08
- **Status:** vigente em `main` pelo PR #3 (`93afc80`). Na branch `ajustes_gerais_3`, ainda sem commit, a tela dispara a consulta ao mudar o filtro e não mostra os cinco cartões de situação. `GET /api/reports` continua devolvendo `byStatus`.
- **Contexto:** A loja passou a ter uma tela de relatórios além do painel operacional.
- **Decisão:** `GET /api/reports` e `/dashboards` filtram pela data de retirada. "Faturados" soma contratos `ACTIVE` e `COMPLETED`. Caução não entra nessa soma. O gráfico agrupa o mesmo recorte por dia, mês ou ano.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** Rascunho, aguardando assinatura e cancelada só entram no valor principal quando o filtro de situação muda.

## Registro de decisão

- **Identificador:** ADR-020
- **Data:** 2026-11-08
- **Status:** vigente na árvore de trabalho de `ajustes_gerais_3`, ainda não commitado
- **Contexto:** O painel passou a ser a tela do que está acontecendo com as motos, e o faturamento ficou em `/dashboards`.
- **Decisão:** `GET /api/dashboard` lista contratos `DRAFT`, `AWAITING_SIGNATURE` e `ACTIVE`, com saída, devolução, pacote, placa e telefone. A tela mostra o atraso só da locação `ACTIVE` já vencida. O atalho de WhatsApp abre `wa.me`. O botão Devolver, só em `ACTIVE`, abre o contrato. Não há cartão com a soma das locações ativas.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** Reservada e aguardando assinatura não têm Devolver. Telefone fora de 10 ou 11 dígitos não gera link.

## Registro de decisão

- **Identificador:** ADR-021
- **Data:** 2026-11-08
- **Status:** vigente na árvore de trabalho de `ajustes_gerais_3`, ainda não commitado
- **Contexto:** O atraso da devolução passou a ter valor, lido do pacote escolhido no contrato.
- **Decisão:** Todo pacote tem "Valor Hora Adicional (R$)". A coluna `extraHourCents` aceita nulo. Gravar o pacote exige valor positivo. `extraHourChargeCents` calcula `Math.round(centavos da hora * minutos completos / 60)`. No motivo de atraso, a API ignora o valor enviado e recalcula com a hora atual do pacote.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** Pacote antigo mostra "Hora adicional não informada" até ser editado. Pacote apagado deixa a hora nula, porque a relação usa `onDelete: SetNull`. Menos de um minuto vencido não gera valor.

## Registro de decisão

- **Identificador:** ADR-022
- **Data:** 2026-11-08
- **Status:** vigente na árvore de trabalho de `ajustes_gerais_3`, ainda não commitado
- **Contexto:** A cobrança extra da devolução não fica na página do contrato.
- **Decisão:** "Registrar devolução" pergunta "Existe cobrança adicional?". O botão Não conclui a devolução. Sim abre o popup, com atraso e retirada da motocicleta, uma descrição e a soma das linhas. Confirmar grava `POST /api/contracts/:id/charges` quando há linha ou descrição e então conclui a devolução. Cancelar fecha o popup.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** A cobrança de atraso falha com 409 se o pacote não tiver hora adicional. A retirada exige pelo menos 1 centavo. O aviso de diária extra do detalhe continua sem lançar valor sozinho.

## Registro de decisão

- **Identificador:** ADR-023
- **Data:** 2026-11-08
- **Status:** vigente na árvore de trabalho de `ajustes_gerais_3`, ainda não commitado
- **Contexto:** A ficha da moto ainda pedia diária, enquanto a locação já usa o pacote.
- **Decisão:** O campo e a coluna Diária saem da tela de motos. `dailyRateCents` permanece no banco. Moto nova é gravada com `0`. O valor cobrado na locação continua vindo do pacote.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** Contrato já gravado mantém o `dailyRateCents` que tinha na criação.

## Registro de decisão

- **Identificador:** ADR-024
- **Data:** 2026-11-08
- **Status:** vigente em `main` pelo PR #5 (`1a45538`)
- **Contexto:** A loja passou a ter um site público no mesmo SPA do painel. `/` e `/pacotes` já eram rotas administrativas.
- **Decisão:** O site público ocupa `/`, `/modelos`, `/pacotes` e `/suporte`. O login da equipe fica em `/acesso-interno` e `/login` e, depois da sessão, abre `/painel`. O cadastro de pacotes fica em `/painel/pacotes`. O site não cria reserva, pagamento nem sessão.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** Quem tinha o painel em `/` passa a abri-lo em `/painel`. O link público de assinatura continua em `/assinatura/:token`.

## Registro de decisão

- **Identificador:** ADR-025
- **Data:** 2026-11-08
- **Status:** vigente em `main` pelo PR #6 (`77009de`). Na branch `ajustes_diversos`, sem commit, pacotes e suporte passaram a dimensionar o rodapé com `--ftr`, igual ao `--u` de modelos.
- **Contexto:** As páginas públicas seguem prints de referência. O pedido exigiu adaptação à largura e à altura da tela, sem `overflow: hidden` para esconder conteúdo e sem zoom ou escala global.
- **Decisão:** No desktop, as medidas do print viram `calc(N * var(--u))`, com `--u` limitado por `clamp()` e calculado por `100cqw` e `100svh`, um por página. No celular, o tamanho da fonte da raiz usa `clamp()` e as medidas ficam em `rem`.
- **Alternativas consideradas:** Na mesma branch, cada página foi primeiro composta na largura do print e ampliada com `zoom`, calculado em `SiteLayout.tsx` por um `ResizeObserver`. Essa versão foi substituída por pedido explícito de não usar zoom.
- **Consequências:** Uma medida nova no desktop do site precisa ser escrita em `var(--u)`, ou em `var(--k)` no cabeçalho, para acompanhar a tela. As divisões de altura (602, 380, 343 e 328) incluem a linha de copyright do rodapé; mudar a altura do conteúdo exige revê-las. Na branch `ajustes_diversos`, a divisão de pacotes no cálculo de `--u` está em 390 e a altura da seção usa `308 * var(--ftr) + 42 * var(--u)`.

## Registro de decisão

- **Identificador:** ADR-026
- **Data:** 2026-11-09
- **Status:** vigente na árvore de trabalho de `ajustes_diversos`, ainda não commitado
- **Contexto:** O nome exibido no site, no painel e no contrato era ELETRORENT ou Eletrorent.
- **Decisão:** O nome visível é `EletroRent`, com essa capitalização. O cabeçalho do contrato é `EletroRent Locações`. O perfil da loja criado pela primeira vez e o fallback da emissão usam `EletroRent`.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** Pacotes npm, cookie de sessão, banco e `GET /api/health` continuam com o identificador `eletrorent`. Um `StoreProfile` já gravado mantém o nome fantasia anterior até ser editado. Um link de assinatura já emitido guarda o texto antigo até ser gerado de novo.

## Registro de decisão

- **Identificador:** ADR-027
- **Data:** 2026-11-09
- **Status:** vigente na árvore de trabalho de `ajustes_gerais`, ainda não commitado
- **Contexto:** A reserva já avisava que o contrato seguiria pelo WhatsApp, mas o envio dependia de um checkbox desmarcado no detalhe.
- **Decisão:** Salvar a locação, com a loja configurada, emite o link e envia o WhatsApp. Gerar ou substituir o link também envia. O reenvio do mesmo link continua manual. Sem credenciais da Meta, o registro fica `NOT_CONFIGURED`.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** A mensagem da Meta só sai se as credenciais estiverem preenchidas. Sem o cadastro da loja, a reserva permanece em rascunho.

## Registro de decisão

- **Identificador:** ADR-028
- **Data:** 2026-11-09
- **Status:** vigente na árvore de trabalho de `ajustes_gerais`, ainda não commitado
- **Contexto:** O cliente tinha um único campo de endereço.
- **Decisão:** O cadastro guarda também número, complemento, bairro e CEP. A consulta de CEP e de logradouro usa a ViaCEP no browser. A busca pelo endereço fica restrita a Praia Grande - SP. Apagar o CEP limpa o endereço, o número, o complemento e o bairro.
- **Alternativas consideradas:** não há registro no repositório.
- **Consequências:** A migração `20261109220000_customer_address_parts` foi aplicada no Postgres local. O schema `work` do Supabase não recebeu essas colunas nesta sessão. O texto do contrato passa a montar o endereço com as partes novas.

## Registro de decisão

- **Identificador:** ADR-029
- **Data:** 2026-11-09
- **Status:** vigente na árvore de trabalho de `ajustes_gerais`, ainda não commitado
- **Contexto:** O Railway de produção acompanha `main` e grava no schema `work`. O teste precisa usar o Supabase sem levar cadastro de teste para a loja.
- **Decisão:** A máquina usa `APP_ENV=development` e `schema=dev`. A produção usa `APP_ENV=production`, `NODE_ENV=production` e `schema=work`. `npm run db:migrate` cria o arquivo de estrutura no schema `dev` e recusa o schema `work`. `npm run db:deploy` aplica esse arquivo no schema `work` só no Railway, ou com `CONFIRM_PRODUCTION=sim`. Linha de cadastro não entra na migração.
- **Alternativas consideradas:** um terceiro processo no Railway, publicado pela branch `dev`, foi configurado nesta sessão e deixou de ser o caminho. O teste voltou para a máquina, no schema `dev`.
- **Consequências:** O merge em `main` publica o código e a estrutura. O schema `dev` guarda o histórico de teste. Em 2026-11-10 o cadastro do Postgres local foi copiado uma vez para esse schema, sem a tabela de usuários. `APP_ENV` ausente com `NODE_ENV=production` continua valendo produção; nos outros casos, vale o Postgres local.
