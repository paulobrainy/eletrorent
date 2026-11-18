# Planejamento

Nenhum prazo foi atribuído pelo repositório. `origin/main` está em `b31c2c1`, merge do PR #18. O trabalho atual está na branch `ajustar_laryout_tela_inicial_web`, sem commit, PR ou merge.

## Ciclo atual

- **Período:** 2026-11-17.
- **Objetivo:** Reproduzir os três cards da página inicial (`Nossos Modelos`, `Nossos Pacotes` e `Suporte`) com fidelidade visual à imagem de referência, mantendo cabeçalho, banner principal, menu, rodapé e demais páginas inalterados.
- **Itens planejados:** TASK-059 de `docs/backlog.md`.
- **Entregáveis:** Ajustes de dimensões, espaçamento (`13u`), bordas, fundos (incluindo degradê progressivo em três terços até zerar à esquerda em `Nossos Modelos` e painel curvo à direita em `Suporte`), botões, posicionamento de `bike-card.webp` e ícones `ScooterIcon` (`variant="card"`), `Tag` espelhado, `CalendarClockArt` e `AgentArt`.
- **Critérios de aceite:** os três cards reproduzem a referência visual sem alterar outras seções nem quebrar a responsividade; o degradê de `Nossos Modelos` suaviza da traseira da moto até zerar na borda esquerda. O usuário aprovou o resultado visual na sessão.
- **Status:** implementado na árvore de trabalho da branch `ajustar_laryout_tela_inicial_web`, a partir de `main` (`b31c2c1`), sem migração nova, ainda sem commit, PR, merge ou publicação.

## Ciclos anteriores

- **2026-11-15 a 2026-11-17 — Devolução, botão OK e brilho inicial dos cards.** TASK-056, TASK-057 e TASK-058. O PR #18 foi mergeado em `main` (`b31c2c1`). O fundo dos cards de TASK-058 passa a ser substituído por TASK-059 na branch `ajustar_laryout_tela_inicial_web`.

- **2026-11-15 — Busca, peso e o J.** TASK-055. O PR #17 foi mergeado em `main` (`f284966`). O registro daquele ciclo dizia que o código estava sem commit. Esta sessão não conferiu o schema `work` nem o aceite.
- **2026-11-11 — Atraso no horário de São Paulo.** TASK-054. O PR #15 foi mergeado em `main` (`dc7e538`). Não há aceite formal. O processo publicado no Railway não foi conferido depois do merge.

- **2026-11-10 — Vários itens na locação.** TASK-052 e TASK-053. O PR #12 foi mergeado em `main` (`a053aa2`). A migração `20261110210000_contract_items` foi aplicada no schema `work` em 2026-11-11. Não há aceite formal. O processo publicado não foi conferido neste encerramento.
- **2026-11-10 — Tabela pública de pacotes.** TASK-051. O PR #11 foi mergeado em `main` (`97726cf`). Não há aceite formal. A publicação no site não foi conferida neste encerramento.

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
