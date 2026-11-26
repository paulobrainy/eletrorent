# Notas de release

## 2026-11-26 — Preços, Bluetooth e logo do site

- **Resumo:** A tabela pública de `/pacotes` cobra `R$ 180,00` por 1 hora e passa a mostrar o valor da diária. `/modelos` informa Bluetooth. O site público usa o logo anexado. A alteração entra neste commit da branch `ajuste_tabela_preço`, ainda sem merge ou publicação.
- **Alterações:** 1 hora fica `R$ 180,00` na hora e no total. Valor Diária: "-" nas horas, `R$ 700,00` em 1 Diária, `R$ 500,00` em 2 Diárias e `R$ 433,33` em 3 Diárias +. `/modelos` ganha Conectividade Bluetooth. O cabeçalho e o rodapé público, fora da página inicial, usam `logo.png`.
- **Impactos:** Não há migração. O cadastro interno de pacotes não muda. O painel, o login e a assinatura continuam com a marca anterior. A página inicial continua sem logo no rodapé.
- **Validações:** Em 2026-11-26, `npm run typecheck -w @eletrorent/web` passou. `/pacotes` foi conferido em 1440×900, 390×844 e 320×700, sem rolagem horizontal. `/modelos` mostrou Bluetooth em 2026-11-25 nas quatro medidas registradas no histórico. O logo foi visto no cabeçalho de `/` e de `/modelos` e no rodapé de `/modelos`.
- **Riscos e observações:** Não há aceite formal. Publicar este código não altera pacote já gravado no banco. O arquivo `logo.png` entra neste commit.

## 2026-11-23 — Capacete recomendável e tabela pública de pacotes

- **Resumo:** A cláusula do capacete passa a recomendar o uso na scooter elétrica. A tabela pública de `/pacotes` troca 10 horas por 2 horas e atualiza os valores das diárias. A alteração entra neste commit da branch `ajustes_gerais`, ainda sem merge ou publicação.
- **Alterações:** Frase "É recomendável o uso de capacete para a condução de scooter elétrica." Sete linhas na tabela pública, de 1 hora `R$ 150,00` / `R$ 150,00` até 3 Diárias + `R$ 18,06` / `R$ 1.300,00`.
- **Impactos:** Não há migração. O cadastro interno de pacotes não muda. O cartão mostra a frase nova porque desenha as regras na hora. O texto congelado de um link já emitido permanece até o link ser gerado de novo. No detalhe, contrato aguardando assinatura com snapshot antigo pede um novo link.
- **Validações:** Em 2026-11-17, `npm run typecheck` passou nos três pacotes e `http://localhost:5174/pacotes` mostrou as sete linhas em 965 px e em 390 px, sem rolagem horizontal. A tela do contrato não foi aberta. Em 2026-11-23, `npm run typecheck` passou de novo nos três pacotes. O browser não foi reaberto.
- **Riscos e observações:** Não há aceite formal. Publicar este código não altera pacote já gravado no banco nem reescreve contrato já emitido. A quarta linha da tabela continua com o relógio verde, porque o ícone segue a posição da linha; 5 horas ocupou o lugar que era de 10 horas.

## 2026-11-17 — Layout dos três cards da página inicial

- **Resumo:** Os três cards da página inicial (`Nossos Modelos`, `Nossos Pacotes` e `Suporte`) passam a seguir as dimensões, proporções, fundos, botões e artes da imagem de referência, com degradê progressivo em três terços da traseira da moto até zerar à esquerda em `Nossos Modelos`. Alteração na branch `ajustar_laryout_tela_inicial_web`, ainda sem commit, PR, merge ou publicação.
- **Alterações:** Proporções `342 : 302 : 316` com `gap: 13u` e altura `123u`; remoção do brilho radial verde anterior nos cards Pacotes e Suporte; `ScooterIcon` (`variant="card"`), `<Tag>` espelhado, `CalendarClockArt` e `AgentArt` alinhados à referência; `bike-card.webp` em `184u × 138u` com degradê suave decaindo em três etapas até `#030b10` à esquerda; painel curvo lateral e ajuste do botão de WhatsApp em `Suporte`.
- **Impactos:** Restrito aos três cards de `/`. Cabeçalho, hero, menu, rodapé, demais rotas, API e banco de dados não mudam. Não há nova migração Prisma.
- **Validações:** `npm run typecheck` nos três pacotes, `npm run build -w @eletrorent/web`, lints sem erros e conferência visual/responsiva em `http://localhost:5173/` (`1024×602`, `1440×900`, `1920×1080`, `965 px` e `390×844`), com aprovação visual do usuário na sessão.
- **Riscos e observações:** Alteração ainda não commitada nem publicada. Na abertura do PR (`/CRIAR_PR`), conferir se todas as migrações estruturais anteriores já constam no schema `work`, sem copiar linhas de cadastro.

## 2026-11-17 — Devolução, botão OK e fundo dos cards

- **Resumo:** A devolução confirmada avisa que a moto foi devolvida e o OK abre a lista de contratos. O botão OK fica com a largura do Cancelar. Pacotes e Suporte ganham um brilho verde atrás do ícone. A alteração entra no commit da branch `ajustes_gerais` e não foi publicada.
- **Alterações:** Aviso "A moto foi devolvida com sucesso." Classe `btn-ok`. Brilho radial nos cards Pacotes e Suporte.
- **Impactos:** Não há migração. O card Modelos permanece com o verde da foto. Se a devolução falha, a tela não sai do contrato.
- **Validações:** `npm run typecheck -w @eletrorent/web` passou. A lista de contratos abriu o login. O Sim não foi clicado. OK e Cancelar mediram 94 por 44 px na página de login. A página inicial foi aberta em 1024 px, 1440 px e 390 px.
- **Riscos e observações:** Não há aceite formal. O usuário informou que as faixas sólidas não ficaram iguais ao print. O brilho radial ainda não foi confirmado.

## 2026-11-15 — Busca de cliente, peso da moto e o J da página inicial

- **Resumo:** A lista de clientes filtra ao digitar, o item da locação pesquisa o nome no próprio campo, a moto passa a ter peso e o contrato o mostra, e o "j" da página inicial aparece inteiro. A alteração está na branch `ajustes_gerais`, sem commit, e não foi publicada.
- **Alterações:** Consulta da lista cerca de 200 ms depois da digitação. Campo Cliente com seta e lista sobreposta. Coluna `maxWeightKg`. Linha "Peso máximo permitido" e a cláusula de respeitar o peso da moto conforme a descrição do equipamento. Classe `site-home-title-line`.
- **Impactos:** A migração `20261114220000_motorcycle_max_weight` está no schema `dev` e não está no schema `work`. O SQL só adiciona a coluna. Moto já gravada fica com peso 0 até ser editada. Peso 0 não escreve a linha de peso máximo. Link já emitido guarda o texto anterior até ser gerado de novo.
- **Validações:** `npm run typecheck` passou nos três pacotes antes do ajuste final do campo Cliente e da cláusula. `npm run typecheck -w @eletrorent/web` passou depois desse campo. `npm run typecheck -w @eletrorent/shared` passou depois da cláusula. A página inicial foi conferida em 1440 px e em 390 px. As telas logadas não foram abertas.
- **Riscos e observações:** Não há aceite formal. Publicar sem aplicar a migração no schema `work` quebra a leitura da moto. `npm run db:migrate` pediu reset do schema `dev` e o reset não foi feito. Nenhuma linha de cadastro entra nessa migração.

## 2026-11-11 — Atraso no horário de São Paulo

- **Resumo:** O adicional de atraso deixa de usar o fuso do servidor e passa a usar o horário de São Paulo. O PR #15 foi mergeado em `main` (`dc7e538`). O processo publicado no Railway não foi conferido depois disso.
- **Alterações:** `zonedDateTimeMs` e `delayMinutes`. Os comandos de feature, encerramento e PR passam a levar código, cálculo e estrutura para a produção, sem linhas cadastradas.
- **Impactos:** Não há migração nova. Os schemas `dev` e `work` já estavam iguais, com 11 migrações. Cobrança de atraso já gravada conserva o valor antigo até ser confirmada outra vez.
- **Validações:** `npm run typecheck` passou em shared e API antes do PR. 22:00 em São Paulo corresponde a 01:00 UTC. `npm run db:deploy` no schema `work` não tinha pendência.
- **Riscos e observações:** Não há aceite formal. O card em produção só usa o cálculo novo depois que o processo publicado passar a rodar este commit.

## 2026-11-10 — Vários itens na locação

- **Resumo:** Uma locação pode reunir até 10 motos no mesmo cliente e no mesmo contrato. O PR #12 foi mergeado em `main` (`a053aa2`). A migração `20261110210000_contract_items` foi aplicada no schema `work` em 2026-11-11. O processo publicado não foi conferido neste encerramento.
- **Alterações:** Nova locação em popup, com OK, Limpar e Cancelar, e "Reservar e Enviar" para um único contrato. `ContractItem`. Somas de locação e de roubo, furto ou perda total. Card Desconto e coluna VL. Desconto. Dashboards pelo valor final, sem a caução. CPF da assinatura formatado ao digitar. Tela recentralizada no celular ao trocar de rota. Capacete obrigatório nas regras de segurança. "Enviar pelo WhatsApp" abre `wa.me` com o link.
- **Impactos:** A migração `20261110210000_contract_items` está no schema `dev`. O schema `work` não a recebeu. Contrato antigo, sem itens, continua como uma moto. Link de assinatura já emitido guarda o texto anterior, inclusive a cláusula do capacete, até ser gerado de novo. Período, pacote, valor, caução e observação do contrato são os do primeiro item.
- **Validações:** `npm run typecheck` passou nos três pacotes neste encerramento. No browser local, o cliente da segunda linha ficou travado e a troca na primeira atualizou as duas linhas. "Reservar e Enviar" não foi clicado.
- **Riscos e observações:** A migração já está no schema `work`. Nenhuma linha de cadastro foi copiada. Não há aceite formal. O processo publicado não foi conferido neste encerramento.

## 2026-11-10 — Tabela pública de pacotes

- **Resumo:** A página `/pacotes` fica com Pacote, Valor Hora e Valor Total. A coluna Tempo sai, e no celular o cabeçalho permanece visível. O PR #11 levou isso para `main` (`97726cf`). A publicação no site não foi conferida neste encerramento.
- **Alterações:** `SitePackagesPage.tsx`, `content.ts` e `site.css`. Abaixo de 640 px as colunas ocupam 36%, 30% e 34% da tabela e o texto acompanha a largura da tela.
- **Impactos:** Os sete preços permanecem. O cadastro interno em `/painel/pacotes` não muda.
- **Validações:** `npm run typecheck -w @eletrorent/web` passou antes do merge. No browser local, 320 px, 390 px e 430 px mostraram o cabeçalho, sem corte de texto e sem rolagem horizontal da página. O iPhone físico não foi reaberto depois da correção.
- **Riscos e observações:** O código está em `main`. Este encerramento não conferiu se o site publicado já mostra esta tabela. Não há aceite formal.

## 2026-11-10 — Dev e produção

- **Resumo:** A máquina passa a testar no schema `dev` do Supabase. A produção, no schema `work`, recebe código e arquivos de migração, sem as linhas de teste. O PR #10 foi mergeado em `main` (`2384ae0`).
- **Alterações:** `APP_ENV`, trava de banco, `npm run db:migrate`, `npm run db:deploy` e `railway.toml`. O health passa a devolver `environment`.
- **Impactos:** Cadastro feito no dev permanece nesse schema. Coluna, tabela ou função nova sobe no arquivo de migração, aplicado no schema `work` no deploy. O cadastro que já estava no Postgres local foi copiado uma vez para o schema `dev`, sem os usuários.
- **Validações:** `npm run typecheck` passou nos três pacotes. `prisma validate` aceitou o schema. A trava e a contagem da cópia foram conferidas. O painel não foi reaberto no schema `dev`.
- **Riscos e observações:** O deploy observado, `07028953-e475-4ce5-9f48-b0ae8cbdcc7a`, mostrou o start `npm run start` e não mostrou `npm run db:deploy`. A migração `20261109220000_customer_address_parts` foi aplicada no schema `work` a partir desta máquina. O contrato não foi reaberto depois disso. Não há aceite formal.

## 2026-11-09 — Ajustes gerais

- **Resumo:** O link de assinatura sai ao reservar, e a mesma branch reúne lista, gráfico, contrato, endereço e páginas legais. A alteração está só na branch `ajustes_gerais`, sem commit, e não foi publicada.
- **Alterações:** Envio automático do WhatsApp na reserva e na emissão. Colunas VL. Previsto, VL. Adicional e VL. Final, com filtro de adicional. Gráfico de colunas por dia da semana. Cards Retirada, Devolução prevista e Devolução real. CPF do cartão com ponto e traço. Cliente com número, complemento, bairro e CEP. Período com Horas antes de Diária. Páginas `/privacidade` e `/termos`.
- **Impactos:** A migração `20261109220000_customer_address_parts` foi aplicada no Postgres local `127.0.0.1:5433`. O Supabase não foi migrado. Sem credenciais da Meta, o envio fica `NOT_CONFIGURED`. A busca de CEP pelo endereço vale para Praia Grande - SP.
- **Validações:** `npm run typecheck` passou nos três pacotes depois do endereço. `npm run typecheck -w @eletrorent/web` passou de novo depois dos cards de horário. `/privacidade` e `/termos` abriram no browser local. As telas logadas não foram abertas.
- **Riscos e observações:** Nada foi commitado. Publicar sem a migração nova quebra o cadastro de cliente em produção. Os links legais do Railway só respondem depois da publicação.

## 2026-11-09 — Site, assinatura e devolução

- **Resumo:** O site espera a foto antes de mostrar a tela, o WhatsApp público muda de número e o contrato separa despesa adicional de devolução. O código está em `8175ac2`. `96daff4` registrou a publicação anterior. Não houve PR.
- **Alterações:** Espera de até 5 segundos nas fotos públicas. WhatsApp `11 4863-5501`. Placeholder de CPF `123.456.789.00`. Aviso de reserva criada. Cards Valor previsto, Adicional e Valor total. Despesa adicional com desconto. Devolução com Sim e Cancelar.
- **Impactos:** O cadastro interno de pacotes não muda. A migração `20261109170000_contract_discount` foi aplicada no Postgres local e no schema `work` do Supabase. O deploy publicado é `418eef0f-f6ed-4b43-b380-1d4b6cdba332`, com sucesso.
- **Validações:** `npm run typecheck` passou no encerramento anterior, nos três pacotes. Neste encerramento, `GET /api/health` respondeu `ok: true` e `service` `eletrorent`. O usuário confirmou que a espera das fotos está funcionando.
- **Riscos e observações:** A migração já está no schema `work`. Cancelar não encerra a locação. A tabela, o WhatsApp, o CPF, os cards e os botões da devolução continuam sem confirmação.

## 2026-11-09 — Identificadores e navegação do painel

- **Resumo:** Os identificadores `veltroni` passam a `eletrorent` e o painel reaproveita a última consulta. Os commits `5d0abdc` e `f26ddc6` estão em `main`. Não houve PR.
- **Alterações:** Pacotes npm `@eletrorent/*`, cookie `eletrorent_session` e `service` `eletrorent`. Consultas do painel em paralelo. Listas do painel aparecem de novo com o último resultado.
- **Impactos:** A equipe precisa entrar outra vez depois da troca do cookie. A primeira abertura de cada tela ainda espera o banco.
- **Validações:** `npm run typecheck` passou antes do envio. O Railway concluiu os dois deploys. `GET /api/health` respondeu `ok: true`.
- **Riscos e observações:** O serviço do segundo deploy ficou em `us-east4-eqdc4a`. O banco continua em São Paulo.

## 2026-11-09 — Marca EletroRent e tabela de pacotes

- **Resumo:** O nome visível passa a ser EletroRent e a tabela pública de pacotes ganha valor por hora e totais novos. A alteração está só na branch `ajustes_diversos`, sem commit, e não foi publicada.
- **Alterações:** Site, painel, login, contrato novo e nome fantasia inicial. Tabela de `/pacotes` com Pacote, Tempo, Valor Hora e Valor Total. Rodapé de pacotes e suporte na mesma escala do de modelos.
- **Impactos:** Pacotes npm, cookie, banco e health continuam `eletrorent`. O cadastro interno de pacotes não muda. Perfil e link de assinatura já gravados conservam o texto anterior.
- **Validações:** `npm run typecheck` passou no encerramento, nos três pacotes. O browser não foi aberto nesta sessão.
- **Riscos e observações:** Nada foi commitado. A posição da linha verde e o degradê da praia não foram medidos no browser.

## 2026-11-08 — Layout do site público

- **Resumo:** As páginas públicas seguem os prints de referência e se ajustam à largura e à altura da tela. A alteração está só na branch `ajustar_layout_pagina_web`, sem commit, e não foi publicada.
- **Alterações:** Fonte Poppins. Cabeçalho igual nas quatro páginas. Fontes e imagens menores. Uma só barra de rolagem, a do navegador. Medidas com `clamp()`, `cqw`, `svh` e `rem`, sem zoom. Na inicial, foto visível atrás do título em degradê, sem desfoque, mais clara e nítida, e cards mais próximos do print, com nova foto no card de modelos.
- **Impactos:** Textos, preços, rotas, menu e links de WhatsApp não mudaram. O painel não foi alterado.
- **Validações:** `npm run typecheck` e `npm run build -w @eletrorent/web` passaram. No browser local, as quatro páginas couberam sem rolagem em 1920x1080, 1600x900, 1366x768 e outras quatro resoluções de desktop, sem rolagem horizontal em 768 e 390 px.
- **Riscos e observações:** Nada foi commitado. As fotos têm até 1280 px de largura e podem perder nitidez em 1920 px e em telas retina. Em telas 16:10, a inicial deixa uma faixa vazia abaixo do rodapé.

## 2026-11-08 — Site institucional

- **Resumo:** Site público da Eletrorent em Praia Grande, no mesmo frontend do painel. Entrou em `main` pelo PR #5 (`1a45538`). Não há registro de publicação.
- **Alterações:** Páginas de início, modelos, pacotes e suporte. Atendimento pelo WhatsApp `11 94205-3188`. Login da equipe em `/acesso-interno`. Painel em `/painel` e cadastro de pacotes em `/painel/pacotes`.
- **Impactos:** Quem abria o painel em `/` passa a usar `/painel`. O endereço `/pacotes` deixa de ser o cadastro interno e passa a ser a tabela pública. Não há reserva nem pagamento no site.
- **Validações:** `npm run typecheck` passou no encerramento. As rotas públicas e a tela de login foram abertas no browser local. Nenhuma senha foi enviada.
- **Riscos e observações:** Nada foi commitado nem enviado ao remoto. Os preços de 2 e 3 diárias estão abaixo do preço de 1 diária e pedem conferência antes de publicar.

## 2026-11-08 — Ajustes gerais 3

- **Resumo:** Painel das motos em operação, hora adicional do pacote e cobrança na devolução. A alteração está só na branch `ajustes_gerais_3` e não foi publicada.
- **Alterações:** A lista do painel passa a incluir reservada e aguardando assinatura, com saída, devolução, atraso e WhatsApp. Devolver abre o contrato ativo. O pacote ganha hora adicional proporcional aos minutos completos. A devolução pergunta se existe cobrança e só então abre atraso ou retirada. Dashboards atualiza ao mudar o filtro. Contratos ganham filtro imediato. A diária sai da tela de motos. A equipe fica em uma linha.
- **Impactos:** Pacote antigo não cobra atraso até o campo ser preenchido. Moto nova grava diária zero; o valor da locação vem do pacote. O aviso do detalhe continua sem lançar diária extra sozinho.
- **Validações:** `npm run typecheck` passou no encerramento. O Prisma informou o schema local em dia, com 8 migrações. O browser logado não foi aberto.
- **Riscos e observações:** Nada foi commitado nem enviado ao remoto. A hora de atraso é recalculada na gravação a partir do pacote atual, não de uma cópia antiga.

## 2026-11-08 — Ajustes gerais 2

- **Resumo:** Farol de status, prazo de dez minutos para assinar, relatórios, troca de senha e lista de pacotes. A alteração está só na branch `ajustes_gerais_2` e não foi publicada.
- **Alterações:** Status colorido na lista e no detalhe. Painel só com contratos ativos. Cronômetro na página pública, com cancelamento e liberação da moto. Tela Dashboards, com filtros e gráfico. Popup de senha para qualquer papel. Pacotes em linha, com editar e excluir.
- **Impactos:** Link antigo não recebe o prazo de dez minutos até ser gerado de novo. Quem troca a senha precisa saber a senha atual daquele acesso. O faturamento padrão soma só locação em andamento e devolvida.
- **Validações:** `npm run typecheck` passou durante a sessão. Migração aplicada no Postgres local. Os fluxos citados no histórico de 2026-11-08 foram abertos no browser, com as exceções registradas lá.
- **Riscos e observações:** `prisma generate` não concluiu a troca do engine porque o arquivo estava em uso. Nada foi commitado nem enviado ao remoto.

## 2026-11-07 — Ajustes gerais

- **Resumo:** Popups de confirmação, papel de gerente, pacotes de locação e valor da moto na frase de roubo. A alteração está só na branch `ajustes_gerais` e não foi publicada.
- **Alterações:** OK depois de gravar, com retorno à lista em cliente novo, moto nova e devolução. Equipe separada por administrador, gerente e atendente. Pacotes de horas e de diárias. Contrato com período, data, hora e nome do pacote. Frase de roubo com o valor pago da moto.
- **Impactos:** Link já emitido precisa ser gerado de novo para levar o texto novo. Pacote de diária precisa das três faixas para o valor automático. Quem já abriu contrato não pode ser excluído.
- **Validações:** `npm run typecheck` passou. Migrações aplicadas no Postgres local. Os fluxos citados no histórico desta data foram abertos no browser, exceto a hora atual da diária e a frase de roubo.
- **Riscos e observações:** `prisma generate` não concluiu a troca do engine porque o arquivo estava em uso. Nada foi commitado nem enviado ao remoto.

## 2026-11-07 — Cartão do contrato

- **Resumo:** A tela de contrato e a página pública passam a mostrar o comprovante com o nome Eletrorent Locações. O PR #1 depois levou esse layout para `main` (`34a6269`). A frase de perda total descrita abaixo foi alterada depois, só na branch `ajustes_gerais`.
- **Alterações:** Cartão do contrato, texto congelado correspondente, valor pago no cadastro da moto, item Nova Locação no menu, linha Disponíveis na frota e aviso de assinatura digital na página pública. O botão Imprimir saiu da página pública.
- **Impactos:** Link já emitido com o texto antigo precisa ser gerado de novo antes da assinatura. Motos existentes ficam com valor pago 0 até alguém preencher o campo. A frase de perda total do contrato continua `R$ 22.000,00`.
- **Validações:** `npm run typecheck` passou no encerramento. Migração aplicada no Postgres local. Página pública conferida no browser. Painel logado não conferido.
- **Riscos e observações:** `prisma generate` não concluiu a troca do engine porque o arquivo estava em uso. Nada foi commitado nem enviado ao remoto.
