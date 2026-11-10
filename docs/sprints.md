# Planejamento

Nenhum prazo foi atribuído pelo repositório. A branch de trabalho é `ajustes_gerais`, sem commit, a partir de `main` (`2683efc`).

## Ciclo atual

- **Período:** 2026-11-09 a 2026-11-10.
- **Objetivo:** Testar na máquina, no schema `dev`, e publicar em produção só o código e a estrutura.
- **Itens planejados:** TASK-050 de `docs/backlog.md`.
- **Entregáveis:** `APP_ENV`, trava de banco, migração que não copia linha de teste, `railway.toml` e o procedimento em `docs/ambientes.md`.
- **Critérios de aceite:** a máquina com `APP_ENV=development` só abre `schema=dev`; produção só abre `schema=work`; `db:migrate` recusa `work`; `db:deploy` de `work` pede o Railway ou confirmação; o health informa o ambiente. A trava foi conferida por script. O painel ligado ao schema `dev` não foi reaberto depois da cópia.
- **Status:** sem commit, sem PR e sem publicação deste código. O schema `dev` está migrado e recebeu o cadastro local, sem os usuários. O detalhe está em `docs/ambientes.md`.

## Ciclos anteriores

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
