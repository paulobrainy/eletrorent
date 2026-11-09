# Planejamento

Nenhum prazo foi atribuído pelo repositório. A branch de trabalho é `publicar_app`. `main` e `origin/main` estão em `8175ac2`.

## Ciclo atual

- **Período:** 2026-11-09.
- **Objetivo:** Ajustar o site público, a assinatura e a devolução do contrato e publicar este ciclo.
- **Itens planejados:** TASK-047 de `docs/backlog.md`.
- **Entregáveis:** espera das fotos do site, WhatsApp `11 4863-5501`, placeholder de CPF, cards de valor, despesa adicional, desconto e o texto da reserva criada.
- **Critérios de aceite:** os descritos em TASK-047. `npm run typecheck` passou no encerramento, nos três pacotes. O browser não foi aberto para estes ajustes.
- **Status:** commit `8175ac2` enviado direto para `main`. Não houve PR. A migração `20261109170000_contract_discount` foi aplicada no Supabase, banco `eletrorent`, schema `work`. O Railway concluiu o deploy `f001e50a-6135-4b63-aca1-7dcf82f8f48b`. `GET /api/health` respondeu `ok: true`.

## Ciclos anteriores

- **2026-11-09 — Publicação e navegação.** TASK-046. Os commits `5d0abdc` e `f26ddc6` foram enviados direto para `main`. Não houve PR. O Railway publicou os dois. O serviço do deploy `f26ddc6` ficou em `us-east4-eqdc4a`.
- **2026-11-09 — Marca EletroRent e tabela de pacotes.** TASK-044 e TASK-045. O PR #7 foi mergeado em `main` (`305455f`).
- **2026-11-08 — Layout do site público.** TASK-043. O PR #6 foi mergeado em `main` (`77009de`).
- **2026-11-08 — Site institucional.** TASK-042. O PR #5 foi mergeado em `main` (`1a45538`).

- **2026-11-08 — Ajustes gerais 3.** TASK-031 a TASK-041. O PR #4 foi mergeado em `main` (`61b5408`).
- **2026-11-08 — Ajustes gerais 2.** TASK-023 a TASK-030. O PR #3 foi mergeado (`93afc80`). O painel só com contratos ativos descrito nesse ciclo foi substituído no ciclo de ajustes gerais 3.
- **2026-11-07 — Ajustes gerais.** TASK-018 a TASK-022. O PR #2 foi mergeado em `main` (`534baee`).
- **2026-11-07 — Cartão do contrato.** TASK-014 a TASK-017. O PR #1 foi mergeado em `main` (`34a6269`).
- **2026-11-07 — Documentação inicial.** Arquitetura, decisões e backlog do código então em `7005b66`, sem feature de produto. Nenhum aceite executado nessa leitura.
