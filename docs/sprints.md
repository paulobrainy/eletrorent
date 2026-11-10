# Planejamento

Nenhum prazo foi atribuído pelo repositório. A branch de trabalho é `ajustes_gerais`, sem commit, a partir de `main` (`cc6d22f`).

## Ciclo atual

- **Período:** 2026-11-09.
- **Objetivo:** Enviar o link de assinatura ao reservar e reunir os ajustes pedidos na mesma branch.
- **Itens planejados:** TASK-048 e TASK-049 de `docs/backlog.md`.
- **Entregáveis:** envio automático do WhatsApp, páginas de privacidade e termos, colunas e filtro da lista de contratos, gráfico por dia da semana, cards de horário do contrato, CPF formatado, endereço do cliente com CEP e a ordem Horas/Diária.
- **Critérios de aceite:** os descritos em TASK-048 e TASK-049. `npm run typecheck` passou nos três pacotes depois do endereço. `npm run typecheck -w @eletrorent/web` passou de novo depois dos cards de horário. `/privacidade` e `/termos` foram abertas no browser local. As telas logadas não foram abertas.
- **Status:** sem commit, sem PR e sem publicação. A migração `20261109220000_customer_address_parts` foi aplicada só no Postgres local `127.0.0.1:5433`. Não há aceite formal.

## Ciclos anteriores

- **2026-11-09 — Site, assinatura e devolução.** TASK-047. Os commits `8175ac2` e `96daff4` estão em `main`. Não houve PR. A migração `20261109170000_contract_discount` foi aplicada no Supabase, schema `work`. O deploy publicado é `418eef0f-f6ed-4b43-b380-1d4b6cdba332`. Não há aceite formal.
- **2026-11-09 — Publicação e navegação.** TASK-046. Os commits `5d0abdc` e `f26ddc6` foram enviados direto para `main`. Não houve PR. O Railway publicou os dois. O serviço do deploy `f26ddc6` ficou em `us-east4-eqdc4a`.
- **2026-11-09 — Marca EletroRent e tabela de pacotes.** TASK-044 e TASK-045. O PR #7 foi mergeado em `main` (`305455f`).
- **2026-11-08 — Layout do site público.** TASK-043. O PR #6 foi mergeado em `main` (`77009de`).
- **2026-11-08 — Site institucional.** TASK-042. O PR #5 foi mergeado em `main` (`1a45538`).

- **2026-11-08 — Ajustes gerais 3.** TASK-031 a TASK-041. O PR #4 foi mergeado em `main` (`61b5408`).
- **2026-11-08 — Ajustes gerais 2.** TASK-023 a TASK-030. O PR #3 foi mergeado (`93afc80`). O painel só com contratos ativos descrito nesse ciclo foi substituído no ciclo de ajustes gerais 3.
- **2026-11-07 — Ajustes gerais.** TASK-018 a TASK-022. O PR #2 foi mergeado em `main` (`534baee`).
- **2026-11-07 — Cartão do contrato.** TASK-014 a TASK-017. O PR #1 foi mergeado em `main` (`34a6269`).
- **2026-11-07 — Documentação inicial.** Arquitetura, decisões e backlog do código então em `7005b66`, sem feature de produto. Nenhum aceite executado nessa leitura.
