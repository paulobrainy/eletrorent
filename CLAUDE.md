# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

EletroRent é a plataforma de locação de motos elétricas da loja: painel da equipe, site público e página pública de assinatura de contrato. Código, mensagens de erro, documentação e commits (`feat: ...`, `fix: ...`) são em português.

## Comandos

Rodar na raiz (npm workspaces: `apps/api`, `apps/web`, `packages/shared`).

```bash
npm run dev          # API em :3333 e Vite em :5173 (proxy /api)
npm run build        # web e depois api
npm run typecheck    # os três pacotes; não há linter configurado

npm test --workspaces --if-present       # não existe "npm test" na raiz
npm test -w @eletrorent/api              # um pacote
```

Um arquivo de teste ou um caso só (`node:test` via `tsx`), a partir da pasta do pacote:

```bash
npx tsx --test test/weeklyDueDay.test.ts
npx tsx --test --test-name-pattern="trecho do nome" test/weeklyDueDay.test.ts
```

Banco:

```bash
npm run db:local     # Postgres embutido em :5433, só como shadow do Prisma; manter aberto durante o db:migrate
npm run db:migrate   # prisma migrate dev no schema dev
npm run db:deploy    # aplica migrações existentes
npm run create-admin -- --name "Nome" --email "a@b.com" --password "Senha123"
```

Os testes da API não usam banco: definem `process.env` antes de importar o código (por isso os `import()` dinâmicos) e substituem métodos do `prisma` exportado por `lib/prisma.ts`. O teste `inspectionPdf` lê o PDF com `pdftotext` quando ele está no PATH e exige a versão do Poppler. A do Xpdf, que vem no Git Bash, não lê stdin e faz o teste falhar.

## Ambientes e banco

Dev e produção são **schemas do mesmo banco Supabase**: `dev` (esta máquina, `APP_ENV=development`) e `work` (Railway, `APP_ENV=production`). `apps/api/src/lib/databaseTarget.ts` recusa combinações trocadas e impede a API de subir. Detalhes em `docs/ambientes.md` e `docs/PRODUCAO.md`.

- Merge em `main` publica em produção pelo Railway (`railway.toml`).
- Migração só leva estrutura. Nunca `INSERT`, `UPDATE`, `DELETE`, `COPY` nem linha de cadastro.
- `db:deploy` contra `work` fora do Railway exige `CONFIRM_PRODUCTION=sim`.
- Mudança em `schema.prisma` precisa ir no mesmo commit que a migração gerada.

## Arquitetura

**`packages/shared`** é consumido como TypeScript-fonte, sem build. Contém os esquemas Zod usados tanto nos formulários quanto em `validate()` nas rotas, os cálculos de valores e datas e o texto dos contratos. Regra usada pelos dois lados fica aqui.

**`apps/api`** (Express + Prisma): `routes/` trata HTTP e as regras simples; `services/contracts.ts` concentra o ciclo do contrato; `lib/present.ts` monta o JSON das respostas de contrato e cliente. Campo novo nessas respostas precisa passar por `presentContract` e, se for para a página de assinatura, por `presentPublicContract`. Erros são `AppError(status, code, mensagem, fields?)`, e `fields` alimenta o destaque dos campos no formulário. Em produção a API também serve `apps/web/dist`. O `build` é um bundle esbuild com `--external` listado à mão: dependência nova de runtime entra nessa lista em `apps/api/package.json`.

**`apps/web`** (React + Vite + Tailwind) é um único SPA com três áreas, em `App.tsx`:
- site público (`src/site/`, rotas `/`, `/modelos`, `/pacotes`, `/trabalho`, `/suporte`);
- assinatura pública (`/assinatura/:token`);
- painel com login (`src/pages/`). `/pacotes` é do site; o cadastro interno é `/painel/pacotes`.

Preços e planos do site são fixos em `src/site/content.ts` e **não** vêm de `RentalPackage`/`RentalPlan`: mudar um não muda o outro.

Nas páginas do site, as medidas de desktop usam `calc(N * var(--u))` (`--k` no cabeçalho), e as de celular usam `rem`. Não usar zoom nem escala global.

### Contratos

Há dois tipos, que divergem em tela, texto e cobrança:

| | `STANDARD` (lazer) | `MONTHLY` (trabalho) |
|---|---|---|
| Preço | `RentalPackage`, por horas ou diária | `RentalPlan`, copiado para os campos `plan*` do contrato |
| Texto | `shared/contractSheet.ts` | `shared/monthlyContractSheet.ts` |
| Ativação | assinatura pelo link público | envio por e-mail (`services/email.ts`, Resend) e botão **Iniciar Contrato** (`startContract`); não gera link |
| Detalhe no painel | `LeisureContractDetail` | `WorkContractDetail` |
| Extras | cobranças de atraso e retirada | RG, maioridade e comprovante de endereço obrigatórios; PDF de contrato e de vistoria (`services/contractPdf.ts`) |

Ciclo: `DRAFT` → `AWAITING_SIGNATURE` → `ACTIVE` → `COMPLETED`, ou `CANCELLED`. A mensal vai de `DRAFT` direto para `ACTIVE`. O status da moto é efeito do contrato (`RESERVED` ao criar, `RENTED` ao assinar ou iniciar, liberada no fim) e não pode ser trocado à mão enquanto estiver presa. Um contrato pode ter várias motos em `ContractItem`; `Contract.motorcycleId` é a primeira, e contratos antigos só têm ela.

- **Texto congelado:** a emissão (ou o início, na mensal) grava `termsSnapshot` e o hash SHA-256. O detalhe e a página de assinatura remontam o texto com o `shared` atual e comparam com o snapshot. Portanto, mudar qualquer frase ou dado do texto invalida os links pendentes até serem gerados de novo.
- **Prazo de assinatura:** 10 minutos (`SIGNATURE_WINDOW_MINUTES`). `expireUnsignedContracts` roda a cada 15 s e antes das operações de contrato, cancelando e liberando as motos.
- **WhatsApp e e-mail:** sem credenciais da Meta ou do Resend a mensagem fica `NOT_CONFIGURED`; nunca marcar como enviada.
- **Comprovante de endereço:** a validação por IA é controlada por `ADDRESS_PROOF_AI_PROVIDER`. Em `off` (padrão), o arquivo é só anexado. Ligada, um comprovante não aprovado bloqueia, e só `ADMIN` pode liberar.

### Convenções de domínio

- Dinheiro é inteiro em centavos (`*Cents`). A caução não entra no total nem no faturamento.
- Datas de locação são `YYYY-MM-DD` em UTC (`dateToIso`/`parseDate`); "hoje" e atraso usam `America/Sao_Paulo`, pelas funções de `shared/text.ts`, não o fuso do servidor.
- Papéis: `ADMIN`, `GERENTE` e `ATTENDANT`. Gerente não vê nem cria administradores. Configurações da loja são só de `ADMIN`.
- O nome exibido é `EletroRent`; identificadores técnicos ficam `eletrorent`.

## Fluxo de trabalho

Os procedimentos completos estão em `.cursor/commands/` (`INICIAR_CHAT`, `CRIAR_FEATURE`, `ENCERRAR_CHAT`, `CRIAR_PR`, `FINALIZAR_FEATURE`). Leia o correspondente quando o usuário pedir uma dessas etapas. O essencial:

- Trabalhar em branch criada de `main` atualizada, nunca direto em `main`. Implementar só o escopo pedido.
- Commit, push e PR só na etapa de PR; o merge não é feito pelo agente.
- Na etapa de PR, as migrações pendentes são aplicadas no schema `work` antes de encerrar. Siga o passo 8 de `CRIAR_PR.md`, sem gravar a URL no `.env` nem imprimi-la.
- Em `docs/`, registrar só o que foi confirmado e não chamar de publicado ou mergeado o que não foi verificado. `arquitetura.md` e `decisoes.md` são registros datados, com trechos já superados: confira no código.
