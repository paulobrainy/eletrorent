# Ambientes

Há dois ambientes. A máquina grava no schema `dev`. A produção grava no schema `work`. O que sobe para a loja é o código e a estrutura do banco. Linha de teste não sobe.

## O que cada um é

| Ambiente | Onde o processo roda | Branch | `APP_ENV` | Banco |
|---|---|---|---|---|
| Dev | esta máquina, `npm run dev` | a branch da tarefa | `development` | Supabase, `schema=dev` |
| Produção | Railway | `main` | `production` | Supabase, `schema=work` |

Os dois schemas ficam no mesmo banco `eletrorent`. A URL da máquina leva `schema=dev`. A URL do Railway leva `schema=work`. O código recusa a troca.

`APP_ENV` ausente continua valendo `production` quando `NODE_ENV=production`, e `local` nos outros casos. `local` é o Postgres desta máquina, com `schema=public`, e não é o caminho do dia a dia.

O domínio `eletrorent.com.br` fica na produção. Na máquina, o painel abre em `http://localhost:5173`.

## O que sobe e o que fica no teste

Uma locação, um cliente ou uma moto cadastrados no dev são linhas do schema `dev`. O deploy não copia essas linhas.

Uma coluna nova, uma tabela nova ou outra mudança de estrutura nasce com `npm run db:migrate` no schema `dev`. O Prisma grava um arquivo em `apps/api/prisma/migrations/`. Esse arquivo entra no Git. No deploy, o Railway executa `npm run db:deploy` e aplica só esse arquivo no schema `work`.

Uma função nova do programa sobe junto com o código, no merge em `main`. Função nova do banco, quando existir, entra no mesmo arquivo de migração.

O arquivo de migração não deve trazer `INSERT` de cadastro de teste. Esse cadastro permanece no schema `dev`.

## Como uma alteração chega na loja

1. A branch da tarefa nasce de `main`.
2. `npm run dev` usa o schema `dev`. O teste é em `http://localhost:5173`.
3. Se a estrutura mudou, `npm run db:migrate` cria o arquivo e aplica no schema `dev`. Para criar o arquivo, o Postgres local da porta 5433 precisa estar aberto: ele só serve de banco sombra e não guarda o cadastro.
4. O merge em `main` faz o Railway construir, aplicar as migrações pendentes no schema `work` e publicar `https://eletrorent.com.br`.
5. `GET /api/health` na loja responde `environment` `production`. Na máquina, responde `development`.

## O que o repositório já faz

- `apps/api/src/lib/databaseTarget.ts` recusa schema trocado. A máquina com `APP_ENV=development` só abre `schema=dev`. Produção só abre `schema=work`. A API encerra antes de escutar a porta.
- `npm run db:migrate` recusa o schema `work`.
- `npm run db:deploy` só aplica migração já existente. No schema `work`, só segue no Railway ou com `CONFIRM_PRODUCTION=sim` nesta máquina.
- `railway.toml` manda o Railway executar `npm run db:deploy` antes de `npm run start` e consultar `/api/health`.
- O health devolve `ok`, `service` `eletrorent` e `environment`.

## Estado confirmado em 2026-11-10

O `.env` desta máquina está com `APP_ENV=development`. Uma consulta pelo Prisma respondeu `current_schema()` `dev`, no host `aws-1-sa-east-1.pooler.supabase.com`, banco `eletrorent`. O usuário criou um administrador nesse schema. A cópia do Postgres local `veltroni`, schema `public`, levou 5 clientes, 3 motos, 7 pacotes, a loja, 21 contratos, 5 cobranças, 11 assinaturas, 12 mensagens e 232 registros de auditoria. A tabela `Employee` do dev continuou com 1 linha. Os contratos copiados apontam para esse administrador. A auditoria copiada ficou sem usuário. O schema `work` não foi destino dessa cópia.

O PR #10 foi mergeado em `main` (`2384ae0`). O deploy observado em seguida foi `07028953-e475-4ce5-9f48-b0ae8cbdcc7a`, em `https://eletrorent.com.br`, schema `work`. O log mostrou o passo de start `npm run start` e não mostrou `npm run db:deploy`. A migração `20261109220000_customer_address_parts` foi aplicada nesse schema a partir desta máquina, com `CONFIRM_PRODUCTION=sim`. As colunas `streetNumber`, `complement`, `district` e `zipCode` foram conferidas. O ambiente Railway `development` foi removido.

Um `npm run dev` antigo, dos pacotes `@veltroni/api` e `@veltroni/web`, ainda respondia `environment` `local` quando `/equipe` mostrou 3 pessoas. Esses processos foram encerrados. O painel não foi reaberto depois da cópia para o schema `dev`.

`SHADOW_DATABASE_URL` na máquina aponta para o Postgres local da porta 5433. No Railway a variável existe só para o `prisma generate` aceitar o schema; o deploy não usa esse banco.
