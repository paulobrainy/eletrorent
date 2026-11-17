# Histórico de sessões

A entrada mais recente fica no topo. O que está aqui descreve a sessão daquela data, não o estado permanente do Git.

## 2026-11-17 — Devolução, botão OK e fundo dos cards

- **Objetivo:** Depois do Sim da devolução, avisar que a moto foi devolvida e abrir a lista de contratos. Deixar o OK do mesmo tamanho do Cancelar. Ajustar o fundo dos cards Pacotes e Suporte da página inicial ao print.
- **Alterações realizadas:** Branch `ajustes_gerais`, neste commit, a partir de `main` (`f284966`). `finishReturn` abre o aviso "A moto foi devolvida com sucesso." e o OK chama `/contratos`. A classe `btn-ok` entra no aviso e no OK do item da locação. Pacotes e Suporte ganham um brilho radial em `site.css`. O card Modelos não muda. Não há alteração de schema.
- **Validações executadas:** `npm run typecheck -w @eletrorent/web` passou neste encerramento. No browser, `http://localhost:5173/contratos` abriu o login. Nenhuma senha foi enviada. O Sim não foi clicado. Na página de login, OK com `btn-ok` e Cancelar mediram 94 por 44 px. Limpar mediu 79 por 44 px. A página inicial foi aberta em 1024 px, 1440 px e 390 px. O usuário informou que as faixas sólidas não ficaram iguais ao print.
- **Resultados:** O código entra neste commit da branch `ajustes_gerais`. Não há merge, aceite formal nem publicação. A última versão do fundo é o brilho radial. Ela não teve confirmação de que ficou igual ao print.
- **Pendências:** Abrir a devolução logada e clicar em Sim. Abrir os formulários logados e comparar o OK com Limpar e Cancelar. Confirmar com o usuário se o brilho dos cards ficou igual ao print. Não há merge.
- **Próximos passos:** `/CRIAR_PR` quando for pedido. Não há merge.

## 2026-11-15 — Busca, peso da moto e o J da página inicial

- **Objetivo:** Filtrar a lista de clientes ao digitar, pesquisar o cliente dentro do item da locação, gravar o peso da moto e levá-lo ao contrato, e mostrar por inteiro o "j" de "de um jeito diferente!".
- **Alterações realizadas:** Branch `ajustes_gerais`, sem commit, a partir de `main` (`2008c2e`). A lista de clientes dispara a consulta cerca de 200 ms depois da digitação e o botão Buscar saiu. O campo Cliente do item ficou um texto com seta; a lista abre por cima do formulário e filtra o nome sem diferenciar acento. `Motorcycle.maxWeightKg` entrou no schema, no Zod e no formulário "Peso (kg)". A migração `20261114220000_motorcycle_max_weight` só adiciona a coluna. O contrato mostra "Peso máximo permitido: N kg" quando o peso é maior que zero e ganha a cláusula de respeitar o peso da moto conforme a descrição do equipamento. A linha "de um jeito diferente!" ganhou `site-home-title-line`.
- **Validações executadas:** `npm run typecheck` passou nos três pacotes antes do ajuste final do campo Cliente e da cláusula. Depois do campo com seta e lista sobreposta, `npm run typecheck -w @eletrorent/web` passou. Depois da cláusula, `npm run typecheck -w @eletrorent/shared` passou. A página inicial foi aberta em 1440 px e em 390 px: o gancho do "j" apareceu inteiro e o traço verde não o cobria. As telas logadas não foram abertas. `npm run db:migrate` pediu reset do schema `dev` e o reset não foi feito. A coluna foi aplicada no schema `dev` com `prisma db execute` e a migração foi marcada como aplicada. `prisma generate` terminou com `EPERM` no engine, com o arquivo em uso. O schema `work` não foi alterado.
- **Resultados:** O código está na árvore de trabalho. Não há commit, PR, aceite formal nem publicação. Moto já gravada permanece com peso 0 até ser editada. Link já emitido guarda o texto anterior.
- **Pendências:** Abrir as telas logadas. Preencher o peso das motos que ficaram em 0. Levar a migração ao schema `work` no `/CRIAR_PR`, sem copiar cadastro. Esta documentação está sem commit.
- **Próximos passos:** `/CRIAR_PR` quando for pedido. Não há merge.

## 2026-11-13 — Atraso do adicional e estrutura em produção

- **Objetivo:** Descobrir por que o card Adicional divergia entre dev e produção, e deixar nos comandos que código, cálculo e estrutura do dev vão para a produção, sem as linhas cadastradas.
- **Alterações realizadas:** Branch `calculo_adicional`, commit `a2058f4`. `delayMinutes` usa `zonedDateTimeMs` com `America/Sao_Paulo`. `CRIAR_FEATURE`, `ENCERRAR_CHAT` e `CRIAR_PR` registram a regra. O PR #15 foi mergeado em `main` (`dc7e538`). Nesta data só a documentação mudou.
- **Validações executadas:** Em 2026-11-11, a comparação de colunas entre `dev` e `work` não achou diferença. Os dois schemas tinham 11 migrações. `npm run typecheck` passou em shared e API. 22:00 em São Paulo corresponde a 01:00 UTC. `npm run db:deploy` no schema `work` informou que não havia migração pendente. O card em produção não foi reaberto depois do merge. O `typecheck` não foi repetido neste encerramento: só a documentação mudou.
- **Resultados:** A estrutura não era a causa. O servidor de produção lia o vencimento em UTC e gravava um atraso maior. O código do cálculo está em `main`. Cobrança já gravada não foi alterada. Não há aceite formal. O processo no Railway não foi conferido depois do merge.
- **Pendências:** Publicar o commit no processo em execução, se ainda não estiver, e confirmar de novo a despesa adicional dos contratos que foram gravados com o valor antigo. Esta documentação está sem commit.
- **Próximos passos:** `/CRIAR_PR` quando for pedido, só para esta documentação. Não há merge desta documentação.

## 2026-11-10 — Vários itens na locação

- **Objetivo:** Aceitar mais de uma moto na mesma locação e no mesmo contrato, e aplicar os ajustes pedidos em seguida nessa tela e no contrato.
- **Alterações realizadas:** Branch `ajustes_gerais`, sem commit, no mesmo commit de `main` (`97726cf`). Nova locação com "Adicionar Item", popup OK, Limpar e Cancelar, e "Reservar e Enviar" para um único contrato. O cliente das linhas seguintes fica no cliente da primeira. Migração `20261110210000_contract_items`, aplicada no schema `dev`. Valor da locação e frase de roubo somam os itens. Card Desconto, coluna VL. Desconto e Dashboards pelo valor final, sem a caução. O cabeçalho do detalhe deixa de listar as motos. CPF da assinatura formatado ao digitar. Abaixo de 1024 px, a troca de rota recentraliza a tela. A regra de segurança inclui o capacete na scooter elétrica. "Enviar pelo WhatsApp" abre `wa.me` do cliente com o link. TASK-052 e TASK-053.
- **Validações executadas:** `npm run typecheck` passou nos três pacotes neste encerramento. No browser local, o segundo item deixou o cliente desabilitado e a troca do cliente no primeiro item atualizou as duas linhas. "Reservar e Enviar" não foi clicado. Não havia moto disponível para abrir de novo o popup e conferir a ordem OK, Limpar e Cancelar. O cabeçalho sem as motos e a cláusula do capacete não foram abertos: o preenchimento do login para essa conferência foi bloqueado. O atendente temporário dessa tentativa foi excluído.
- **Resultados:** O código está na árvore de trabalho. Não há commit, PR, aceite formal nem publicação. O schema `work` não recebeu a migração nova. Link já emitido guarda o texto anterior.
- **Pendências:** Clicar em "Reservar e Enviar" e conferir o contrato único. Abrir a ordem dos botões, o cabeçalho e a cláusula do capacete. Aplicar a migração nova no schema `work` antes de publicar.
- **Próximos passos:** `/CRIAR_PR` quando for pedido. Não há merge.

## 2026-11-10 — Pacotes no celular e migração do endereço em produção

- **Objetivo:** Abrir o contrato em produção e deixar a tabela pública de pacotes com Pacote, Valor Hora e Valor Total, visível no celular.
- **Alterações realizadas:** O PR #10 foi aberto e mergeado em `main` (`2384ae0`). Na branch `ajustes_gerais`, ainda sem commit, `SitePackagesPage.tsx`, `content.ts` e `site.css` tiraram a coluna Tempo. Abaixo de 640 px o cabeçalho deixa de ser escondido e as três colunas passam a ocupar 36%, 30% e 34% da tabela. O cadastro interno de pacotes não mudou.
- **Validações executadas:** `GET /api/contracts/:id` em produção respondeu 500. O log do deploy `07028953-e475-4ce5-9f48-b0ae8cbdcc7a` registrou a coluna `Customer.streetNumber` ausente no schema `work` e mostrou o start `npm run start`, sem `npm run db:deploy`. `prisma migrate status` nesse schema listou só `20261109220000_customer_address_parts` como pendente. `npm run db:deploy`, com `CONFIRM_PRODUCTION=sim`, aplicou essa migração e informou schema `work`. A consulta seguinte listou `complement`, `district`, `streetNumber` e `zipCode`. O contrato não foi reaberto. `npm run typecheck -w @eletrorent/web` passou neste encerramento. No browser local, `/pacotes` em 320 px, 390 px e 430 px mostrou os três títulos, sem corte de texto e sem rolagem horizontal da página. O iPhone físico não foi reaberto depois da correção.
- **Resultados:** A migração de endereço está no schema `work`. A tabela de pacotes está só na árvore de trabalho. Não há commit, PR nem publicação dessa tabela. Não há aceite formal.
- **Pendências:** Reabrir um contrato em `https://eletrorent.com.br` e a página `/pacotes` no iPhone. O deploy observado não executou `npm run db:deploy` sozinho.
- **Próximos passos:** `/CRIAR_PR` quando for pedido. Não há merge desta tabela.

## 2026-11-10 — Dev na máquina e produção no Railway

- **Objetivo:** Ter o teste na máquina, gravando no schema `dev`, e levar para a produção só código e estrutura.
- **Alterações realizadas:** Branch `ajustes_gerais`, sem commit, a partir de `main` (`2683efc`). `APP_ENV=development` aceita o Supabase com `schema=dev` e `NODE_ENV=development`. Produção continua exigindo `schema=work`. `npm run db:migrate` recusa criar migração no schema `work`. `npm run db:deploy` só aplica arquivo de migração nesse schema no Railway, ou com `CONFIRM_PRODUCTION=sim`. O Prisma passou a declarar `SHADOW_DATABASE_URL` para gerar o arquivo de migração. O `railway.toml` pede essa migração antes de subir o processo. O ambiente Railway `development` foi criado e depois removido. O `.env` desta máquina aponta para o schema `dev`. O cadastro do Postgres local `veltroni` foi copiado para esse schema, sem a tabela `Employee`.
- **Validações executadas:** `npm run typecheck` passou nos três pacotes. `prisma validate` aceitou o schema. A trava aceitou a máquina com `schema=dev` e recusou `schema=work`, localhost nesse modo e a criação de migração no schema `work`, antes de chamar o Prisma. Uma consulta respondeu `current_schema()` `dev`. A cópia conferiu as contagens de origem e destino. `GET /api/health` do processo antigo respondeu `environment` `local`; esse processo foi encerrado e as portas 3333 e 5173 deixaram de responder. O `typecheck` não foi repetido neste encerramento: só a documentação mudou.
- **Resultados:** O código está na árvore de trabalho. Não há commit, PR, aceite formal nem publicação. A produção continua no deploy `b269b438-a7c8-4c5c-b198-796f1640591d`. No schema `dev` ficaram 5 clientes, 3 motos, 7 pacotes, 21 contratos e 1 usuário. O schema `work` não recebeu essa cópia.
- **Pendências:** Reabrir o painel com `npm run dev` e conferir o health `development` e a equipe com um usuário. Publicar esta branch em `main` para a produção passar a migrar sozinha.
- **Próximos passos:** `/CRIAR_PR` quando for pedido. Não há merge.

## 2026-11-09 — Ajustes gerais

- **Objetivo:** Enviar o link de assinatura ao criar a locação e aplicar os ajustes pedidos em seguida na mesma branch.
- **Alterações realizadas:** Branch `ajustes_gerais`, sem commit, a partir de `main` (`cc6d22f`). O link de assinatura passa a ser emitido e enviado pelo WhatsApp ao salvar a locação, quando a loja está configurada, e também ao gerar ou substituir o link. A lista de contratos ganha VL. Previsto, VL. Adicional, VL. Final e o filtro Adicional. Dashboards ganha o gráfico por dia da semana. O detalhe do contrato mostra Retirada, Devolução prevista e Devolução real. O CPF do cartão usa ponto e traço. O cliente ganha número, complemento, bairro e CEP, com consulta à ViaCEP. O período da nova locação lista Horas antes de Diária. O título do quadro de motos em operação alinha com "Ver todos". Entram `/privacidade` e `/termos`, fora do menu. Migração `20261109220000_customer_address_parts`.
- **Validações executadas:** `npm run typecheck` passou nos três pacotes depois do cadastro de endereço. `npm run typecheck -w @eletrorent/web` passou de novo depois dos cards de horário. `prisma migrate deploy` aplicou a migração nova no Postgres `veltroni`, schema `public`, em `127.0.0.1:5433`. `prisma generate` falhou com `EPERM` ao trocar o engine, com o arquivo em uso; os tipos do client foram atualizados. No browser local, `/privacidade` e `/termos` abriram, e o menu público continuou só com Início, Modelos, Pacotes e Suporte. As telas logadas não foram abertas.
- **Resultados:** O código está na árvore de trabalho. Não há commit, PR, aceite formal nem publicação. O schema `work` do Supabase não recebeu a migração nova.
- **Pendências:** Conferir no painel o envio do link, a lista, o gráfico, os cards de horário e o cadastro de endereço. Publicar as páginas legais antes de cadastrá-las na Meta. Aplicar a migração nova no Supabase antes de publicar.
- **Próximos passos:** `/CRIAR_PR` quando for pedido. Não há merge.

## 2026-11-09 — Encerramento depois da publicação

- **Objetivo:** Conferir o que ficou em `main`, no Supabase e no Railway, e alinhar a documentação a isso.
- **Alterações realizadas:** Nenhum código. `docs/arquitetura.md`, `docs/backlog.md`, `docs/sprints.md`, `docs/releases/README.md` e esta entrada passam a citar `96daff4` e o deploy `418eef0f-f6ed-4b43-b380-1d4b6cdba332`. `.cursor/commands/` e `LEIA-ME.md` continuam modificados e não são desta tarefa.
- **Validações executadas:** Na conferência, `main`, `origin/main` e `HEAD` apontavam para `96daff4`. O Railway lista esse deploy como `SUCCESS`. `GET /api/health` em `https://eletrorent-production.up.railway.app/api/health` respondeu `ok: true` e `service` `eletrorent`. O `typecheck` não foi repetido: o código não mudou neste encerramento.
- **Resultados:** O ciclo já estava publicado. O deploy anterior `f001e50a-6135-4b63-aca1-7dcf82f8f48b` aparece como `REMOVED`. Não há aceite formal e não há PR.
- **Pendências:** Conferir a tabela, o WhatsApp, o CPF, os cards e os dois botões da devolução. A espera das fotos foi confirmada pelo usuário.
- **Próximos passos:** Não há pull request a abrir. O código já está em `main`, e este registro segue o mesmo caminho.

## 2026-11-09 — Publicação, contrato e site

- **Objetivo:** Publicar o EletroRent e, na mesma sessão, ajustar navegação, site, assinatura e devolução.
- **Alterações realizadas:** A branch `publicar_app` foi criada a partir de `main` (`305455f`). Os commits `5d0abdc`, `f26ddc6` e `8175ac2` foram enviados direto para `origin/main`, sem PR. O primeiro troca os identificadores `veltroni` por `eletrorent`. O segundo faz o painel reaproveitar a última consulta e tira a expiração de assinatura das leituras de painel, contratos, motos e relatórios. O terceiro espera as fotos em `SiteLayout.tsx`, troca o WhatsApp público para `551148635501`, muda o placeholder do CPF, o texto da reserva, os cards de valor, a despesa adicional e o desconto, com a migração `20261109170000_contract_discount`. O comando de build do Railway passou a `npm exec -w @eletrorent/api -- prisma generate && npm run build`. `.cursor/commands/` e `LEIA-ME.md` já estavam modificados e não são desta tarefa.
- **Validações executadas:** `npm run typecheck` passou nos três pacotes no encerramento. `prisma migrate deploy` aplicou a migração nova no Postgres local `127.0.0.1:5433` e no schema `work` do Supabase. `GET /api/health` do Railway respondeu `ok: true` depois de `5d0abdc`, de `f26ddc6` e de `8175ac2`. O usuário confirmou que a espera das fotos está funcionando. Os outros ajustes do site e da devolução não tiveram essa confirmação.
- **Resultados:** O processo publicado está no Railway. O deploy de `f26ddc6` ficou em `us-east4-eqdc4a`. O deploy de `8175ac2` é `f001e50a-6135-4b63-aca1-7dcf82f8f48b` e concluiu com sucesso; o commit seguinte, `96daff4`, substituiu esse deploy por `418eef0f-f6ed-4b43-b380-1d4b6cdba332`. O schema `work` recebeu `discountCents`. No `work`, 12 textos de contrato e 6 mensagens ainda contêm o nome antigo. O perfil da loja foi atualizado nos dois bancos. No Postgres local, VL-00017 voltou a `ACTIVE` e a moto X131001 a `RENTED`. Não há aceite formal.
- **Pendências:** Conferir a tabela, o WhatsApp, o CPF, os cards e os dois botões da devolução. A espera das fotos foi confirmada pelo usuário.
- **Próximos passos:** Não há PR deste ciclo. O código já está em `main`.

## 2026-11-09 — Marca EletroRent e tabela de pacotes

- **Objetivo:** Trocar o nome visível para EletroRent e, na mesma branch, atualizar a tabela pública de pacotes e alinhar o rodapé de pacotes e suporte ao de modelos.
- **Alterações realizadas:** Branch `ajustes_diversos`, sem commit, a partir de `main` (`77009de`, PR #6). Nome `EletroRent` no site, no `index.html`, no login, no painel, nas mensagens de WhatsApp, em `CONTRACT_COMPANY_NAME` (`EletroRent Locações`), no `tradeName` inicial e no fallback da emissão. A grafia em maiúsculas foi trocada depois, a pedido. A tabela de `/pacotes` ganhou Valor Hora e Valor Total e as sete linhas pedidas. O rodapé de pacotes e suporte passou a usar `--ftr`, a escala de modelos. A seção dessas páginas foi alongada para a linha verde coincidir com a de modelos. O degradê inferior da foto de pacotes foi alongado para não formar uma faixa. TASK-044 e TASK-045. `.cursor/commands/`, `LEIA-ME.md` e `docs/README.md` já estavam modificados antes desta tarefa e não foram alterados por ela.
- **Validações executadas:** `npm run typecheck` passou nos três pacotes depois da renomeação e de novo no encerramento. O browser não foi aberto nesta sessão.
- **Resultados:** As alterações estão na árvore de trabalho. Não há aceite formal. O cadastro interno de pacotes não mudou. Identificadores técnicos `eletrorent` não mudaram.
- **Pendências:** Commit e PR não foram feitos. Conferir no browser a tabela, a linha verde e o degradê da praia. Loja já configurada mantém o nome fantasia antigo até ser editada. Link de assinatura já emitido guarda o texto anterior.
- **Próximos passos:** `/CRIAR_PR` quando for pedido. Não há merge.

## 2026-11-08 — Layout do site público

- **Objetivo:** Deixar as quatro páginas públicas como os prints de referência e, em seguida, adaptá-las à largura e à altura da tela, sem zoom nem escala global.
- **Alterações realizadas:** Branch `ajustar_layout_pagina_web`, sem commit, a partir de `main` (`1a45538`, PR #5). Arquivos em `apps/web/src/site/`: as quatro páginas, `SiteLayout.tsx`, `site.css`, `icons.tsx`, `ui.tsx` e as fotos WebP. Dependência `@fontsource/poppins`. Cabeçalho igual nas quatro páginas, com a altura e a cor da inicial. Fontes e imagens menores. A barra de rolagem interna saiu. Altura dos cards da inicial no desktop. O `zoom` foi trocado pelas unidades `--k` e `--u` no desktop e por `rem` no celular. Depois do primeiro encerramento, a pedido, a inicial perdeu o fundo desfocado do título, a foto foi ampliada e clareada conforme medição no print, e os cards ganharam foto nova de modelos, ícones maiores, textos ajustados e seta maior no botão do suporte. Em seguida, uma cópia espelhada da foto passou a preencher o lado esquerdo em janelas mais largas que 16:9, e a linha vertical da emenda foi removida. TASK-043 em `docs/backlog.md`. Nesta sessão, as alterações em `.cursor/commands/`, `LEIA-ME.md` e `docs/README.md` já estavam na árvore e não são desta tarefa.
- **Validações executadas:** `npm run typecheck` e `npm run build -w @eletrorent/web` passaram depois da última alteração de código. No browser local, com iframes do tamanho exato, as medições e capturas registradas em TASK-043. A inicial foi comparada com o print em 1024x602 (unidade 1): brilho médio da foto 128 contra 130 do print, posição da moto e degradê medidos por coluna. Depois do ajuste da foto e dos cards, a inicial foi medida de novo sem rolagem de 1024x768 a 2560x1080; a cópia espelhada e a correção da emenda vieram depois e foram conferidas só por captura em 1920x920 e 1024x602. As outras três páginas não mudaram nessa etapa.
- **Resultados:** Nas sete resoluções de desktop medidas, as quatro páginas couberam sem rolagem. A primeira medição deu de 2 a 5 px de rolagem vertical, causada pela linha de copyright; as divisões de altura foram corrigidas e a medição seguinte deu zero. Em 390x844 e 768x1024, a inicial e modelos rolam na vertical, assim como pacotes em 390x844 e suporte em 768x1024, porque o conteúdo empilhado não cabe na tela. Não há aceite formal.
- **Pendências:** Commit e PR não foram feitos. Fotos com 2560 px ou mais para telas retina e 1920 px. A comparação por sobreposição com os prints não foi refeita depois da troca do `zoom`.
- **Próximos passos:** `/CRIAR_PR` quando for pedido. Não há merge.

## 2026-11-08 — Site institucional

- **Objetivo:** Criar o site público da Eletrorent em Praia Grande, no mesmo frontend, sem cadastro, reserva ou pagamento.
- **Alterações realizadas:** Branch `criar_pagina_web`, sem commit, a partir de `61b5408`. Telas em `apps/web/src/site/` para `/`, `/modelos`, `/pacotes` e `/suporte`. Fotos WebP em `apps/web/src/site/assets/`. Login em `/acesso-interno` e `/login`, com destino `/painel` depois da sessão. Cadastro de pacotes em `/painel/pacotes`. A inicial ficou com uma foto, `hero.webp`; a segunda foto da moto, que tinha sido sobreposta, saiu. O banco e a API não foram alterados.
- **Validações executadas:** `npm run typecheck` passou no encerramento, nos três pacotes. No browser em `http://localhost:5173`: a inicial, modelos e pacotes foram reabertos depois da retirada da foto sobreposta; em pacotes, as células de `R$ 240,00` e do valor da última linha estavam dentro da largura de 1440 px. `/acesso-interno` mostrou o login existente. `/painel` sem sessão abriu `/login`. Nenhuma senha foi enviada.
- **Resultados:** O site está na árvore de trabalho. Não há aceite formal. A página de suporte não foi alterada neste encerramento.
- **Pendências:** Commit e PR não foram feitos. Conferir antes de publicar os valores de 2 diárias (`R$ 900,00`) e 3 diárias+ (`R$ 800,00`), menores que 1 diária (`R$ 1.000,00`). O painel logado não foi aberto depois da troca de rota. `docs/PRODUCAO.md` continua ausente.
- **Próximos passos:** `/CRIAR_PR` quando for pedido. Não há merge.

## 2026-11-08 — Ajustes gerais 3

- **Objetivo:** Deixar o painel como controle das motos em operação e permitir cobrar atraso e retirada na devolução.
- **Alterações realizadas:** Branch `ajustes_gerais_3`, sem commit, a partir de `93afc80`. Painel com locadas, reservadas e aguardando assinatura, saída, devolução, atraso, hora adicional e WhatsApp `wa.me`. Botão Devolver só na locação ativa. Pacotes ordenados por valor, cadastro em popup e campo de hora adicional. Filtros imediatos em Dashboards, sem os cinco cartões de situação e sem Atualizar. Filtros da lista de contratos, com Limpar e seleção de moto. Equipe em uma linha e cadastro em popup. Diária removida da ficha e da lista de motos. Devolução pergunta se há cobrança adicional e, em Sim, abre o popup de motivos. Migrações `20261108175000_package_extra_hour` e `20261108180000_contract_charges`. No Postgres local, VL-00011 ficou ativo com a moto X131001 locada; VL-00016 voltou a cancelado e a moto PKG1003 ficou disponível.
- **Validações executadas:** `npm run typecheck` passou no encerramento, nos três pacotes. `npx prisma migrate status` informou 8 migrações e o schema em dia no Postgres `eletrorent` em `127.0.0.1:5433`. O browser logado não foi aberto.
- **Resultados:** O comportamento está na árvore de trabalho. Pacote já existente continua sem hora adicional até alguém editar. O aviso antigo do detalhe, de que nenhuma diária extra foi lançada, permanece.
- **Pendências:** Commit e PR não foram feitos. Conferir no browser o painel, o campo de hora adicional, o botão Devolver e o popup da devolução. `docs/PRODUCAO.md` continua ausente.
- **Próximos passos:** `/CRIAR_PR` quando for pedido. Não há merge.

## 2026-11-08 — Ajustes gerais 2

- **Objetivo:** Farol de status, prazo de assinatura, relatórios, senha, pacotes e o painel.
- **Alterações realizadas:** Branch `ajustes_gerais_2`, sem commit, a partir de `main` (`534baee`). Farol nas telas de contrato e no painel. Prazo de 10 minutos com cancelamento e liberação da moto. Tela `/dashboards` e `GET /api/reports`, com gráfico de área. Popup de senha para todos os papéis. Pacotes em tabela, com edição em popup. Painel só com contratos ativos. Rótulos de valor na nova locação. Consulta do painel em uma conexão, com uma nova tentativa se o banco cair. Migração `20261108003000_signature_due_at`.
- **Validações executadas:** `npm run typecheck` passou nas alterações de código desta sessão. O encerramento não mudou código e não rodou o typecheck de novo. `prisma migrate deploy` aplicou a migração nova no Postgres local. `prisma generate` falhou com `EPERM` no engine. No browser: farol da lista, cronômetro e cancelamento de prazo encurtado, rótulos da nova locação, painel depois do erro de banco, popup de senha, Dashboards com filtros e gráfico, contratos ativos e edição de pacote cancelada sem gravar.
- **Resultados:** O comportamento conferido está na árvore de trabalho. Um atendente temporário foi criado para a prova da senha e excluído pela tela. O contrato do teste de prazo voltou ao estado anterior.
- **Pendências:** Commit e PR não foram feitos. A confirmação de exclusão de pacote não foi clicada. A falha `P1001` do painel não foi reproduzida depois do ajuste.
- **Próximos passos:** `/CRIAR_PR` quando for pedido. Não há merge.

## 2026-11-07 — Ajustes gerais

- **Objetivo:** Popup de OK, papéis da equipe, pacotes de horas e de diárias, horário da diária e valor da moto na frase de roubo.
- **Alterações realizadas:** Branch `ajustes_gerais`, sem commit, no mesmo commit de `main` (`34a6269`). `NoticeDialog`. Papel `GERENTE` e regras de visão e exclusão em `employees.ts`. Pacotes, faixa de diárias, período na nova locação, data com hora no contrato e `assetValueCents` na frase de roubo. Migrações `20261107212000_employee_manager_role`, `20261107223000_rental_packages` e `20261107224500_package_daily_bracket`.
- **Validações executadas:** `npm run typecheck` passou depois da última alteração de código. `prisma migrate deploy` aplicou as três migrações no Postgres local `127.0.0.1:5433`. `prisma generate` falhou com `EPERM` ao trocar o engine, com o arquivo em uso. No browser: popups de cliente, moto, equipe, configurações, pacote e devolução; o OK da devolução abriu `/contratos`; os três papéis da equipe; ordem, rótulos, moeda e faixa dos pacotes; valor vazio até escolher o pacote; período iniciando em "Selecione".
- **Resultados:** O comportamento conferido está na árvore de trabalho. A hora atual da diária e a frase de roubo com o valor da moto não foram abertas no browser. Uma locação de teste por horas foi cancelada pela API; a limpeza seguinte no banco foi interrompida, então o cliente, a moto e o contrato desse teste podem continuar no Postgres local.
- **Pendências:** Commit e PR não foram feitos. Conferir no browser a hora da diária e a frase de roubo. Limpar, se ainda existirem, os registros locais do teste interrompido.
- **Próximos passos:** `/CRIAR_PR` quando for pedido. Não há merge.

## 2026-11-07 — Cartão do contrato

- **Objetivo:** Deixar a tela de contrato no formato do comprovante enviado, com o nome Eletrorent Locações, e aplicar os ajustes pedidos em seguida na mesma branch.
- **Alterações realizadas:** Branch `ajustar_layout_tela_de_contrato` a partir de `main` (`bc4141f`), sem commit. Cartão em `apps/web/src/components/ContractSheet.tsx` e texto em `packages/shared/src/contractSheet.ts`. Campo `assetValueCents` na moto, migração `20261107192400_motorcycle_asset_value` e validação Zod. Menu "Nova Locação". Linha "Disponíveis" na frota. Aviso "Contrato Assinado" e frase de assinatura digital na página pública. Botão Imprimir removido de `SignPage.tsx`.
- **Validações executadas:** `npm run typecheck` passou no encerramento, nos três pacotes. `npx prisma migrate deploy` aplicou a migração no Postgres local `127.0.0.1:5433`. `npx prisma generate` falhou com `EPERM` ao substituir o engine do Windows, porque o arquivo estava em uso. No browser, a página pública de um contrato já assinado mostrou o cartão a 600px, as linhas sob os títulos e a frase "Assinado digitalmente em" abaixo de "Assinatura registrada". O painel logado e o menu não foram abertos: a sessão do browser caiu em `/login`.
- **Resultados:** O layout pedido está na árvore de trabalho. A frase de roubo continua com `R$ 22.000,00` fixo. Motos antigas ficam com valor pago `0` até serem editadas.
- **Pendências:** Ligar `assetValueCents` à frase de perda total. Commit e PR não foram feitos. Verificação logada do painel e do menu.
- **Próximos passos:** `/CRIAR_PR` quando for pedido. Não há merge.

## 2026-11-07 — Inicialização documental

- **Objetivo:** Ler o código do ELETRORENT e preencher a documentação técnica inicial, sem implementar feature.
- **Alterações realizadas:** Reescritos `docs/arquitetura.md`, `docs/decisoes.md`, `docs/backlog.md`, `docs/sprints.md` e este arquivo. Nenhum arquivo em `apps/`, `packages/`, `brand/` ou `scripts/` foi modificado. `docs/README.md`, `docs/releases/README.md`, `LEIA-ME.md` e `.cursor/commands/` não foram alterados por esta sessão.
- **Validações executadas:** Leitura das rotas, serviços, esquema Prisma, páginas, esquemas compartilhados e `README.md`. Conferência dos caminhos de código citados. `git ls-files` e listagem de `docs/` mostraram que `docs/PRODUCAO.md` não existe, embora o `README.md` ainda o cite. `git diff --name-only` separa esta documentação de outras alterações locais já presentes. Não foram executados `npm run typecheck`, a aplicação nem o fluxo de assinatura no browser.
- **Resultados:** A arquitetura registra o monorepo, a máquina de estados do contrato, a assinatura pública, o WhatsApp em falha fechada, o modelo Prisma e o modo de subir API e banco. Doze decisões ficam marcadas como observadas, sem alternativa inventada. O backlog lista o que está implementado, o que está parcial e treze débitos sem prioridade, entre eles o link quebrado para `docs/PRODUCAO.md`.
- **Pendências:** As de `docs/backlog.md`, mais o que esta sessão não investigou: `.env` local, banco em execução, deploy, proteção de branch e verificação automatizada.
- **Próximos passos:** Usar `/INICIAR_CHAT` antes de uma feature. Não há feature aberta.
