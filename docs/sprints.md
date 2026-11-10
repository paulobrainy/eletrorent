# Planejamento

Nenhum prazo foi atribuído pelo repositório. A branch de trabalho é `ajustes_gerais`, em `5756091`, com a tabela de `/pacotes` ainda sem commit. `origin/main` está em `2384ae0`.

## Ciclo atual

- **Período:** 2026-11-10.
- **Objetivo:** Tirar a coluna Tempo da tabela pública de pacotes e manter o cabeçalho visível no celular.
- **Itens planejados:** TASK-051 de `docs/backlog.md`.
- **Entregáveis:** `/pacotes` com Pacote, Valor Hora e Valor Total, e o cabeçalho visível abaixo de 640 px.
- **Critérios de aceite:** a coluna Tempo não aparece; os sete preços permanecem; no celular os três títulos aparecem e a tabela cabe na largura. No browser local, 320 px, 390 px e 430 px cumpriram isso. O iPhone físico não foi reaberto depois da correção.
- **Status:** sem commit, sem PR e sem publicação. `npm run typecheck -w @eletrorent/web` passou.

## Ciclos anteriores

- **2026-11-10 — Dev e produção.** TASK-050. O PR #10 foi mergeado em `main` (`2384ae0`). O deploy observado foi `07028953-e475-4ce5-9f48-b0ae8cbdcc7a`. A migração de endereço foi aplicada no schema `work` a partir desta máquina. Não há aceite formal.
- **2026-11-09 — Ajustes gerais.** TASK-048 e TASK-049. O PR #9 foi mergeado em `main` (`2683efc`).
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
