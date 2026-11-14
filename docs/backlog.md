# Backlog

Leitura do código em 2026-11-07, commit `7005b66`. "Presente" significa que a rota e a tela existem. Não é um aceite executado nesta sessão.

Nada aqui foi classificado como pendente só por ausência de nome de pasta. Cada lacuna foi conferida nas rotas, nos serviços, no `README.md` ou no índice do Git.

## Em andamento

- **TASK-054** — O card Adicional em produção somava um atraso maior que o do dev. A estrutura dos schemas era a mesma: 11 migrações e as mesmas colunas em `dev` e `work`, conferidas em 2026-11-11. A diferença era o fuso do servidor. `delayMinutes` passou a usar `zonedDateTimeMs` com `America/Sao_Paulo`. O card continua a soma das cobranças já gravadas. O PR #15 foi mergeado em `main` (`dc7e538`), commit `a2058f4`. `npm run typecheck` passou em `@eletrorent/shared` e `@eletrorent/api` antes do PR. 22:00 em São Paulo corresponde a 01:00 UTC. Não há migração nova. `npm run db:deploy` no schema `work` não tinha pendência. O processo no Railway não foi conferido depois do merge. Cobrança já gravada não muda até a despesa adicional ser confirmada outra vez. Não há aceite formal.
- **TASK-053** — Vários itens numa locação, na branch `ajustes_gerais`, sem commit, a partir de `main` (`97726cf`). A nova locação começa em "Adicionar Item". O popup tem OK, Limpar e Cancelar. "Reservar e Enviar" cria um contrato com todas as motos e abre `/contratos/:id`. Da segunda linha em diante o cliente fica no cliente da primeira. `ContractItem` guarda as motos; `Contract.motorcycleId` continua a primeira. A migração `20261110210000_contract_items` foi aplicada no schema `dev` e, em 2026-11-11, também no schema `work`. Nenhuma linha de cadastro foi copiada. O texto seguinte foi escrito antes dessa aplicação. O valor da locação e a frase de roubo somam os itens. O detalhe ganha o card Desconto. A lista ganha VL. Desconto. O cabeçalho do detalhe não repete as motos. Dashboards e o recorte usam locação vezes a quantidade, mais cobranças, menos desconto. A caução fica de fora. A assinatura formata o CPF enquanto digita. Abaixo de 1024 px a troca de rota recentraliza a tela. A regra de segurança inclui o capacete na scooter elétrica. `npm run typecheck` passou nos três pacotes neste encerramento. No browser local, o cliente da segunda linha ficou travado e a troca na primeira atualizou as duas linhas. "Reservar e Enviar" não foi clicado. A ordem dos botões, o cabeçalho sem as motos e a cláusula do capacete não foram abertos. Não há aceite formal.
- **TASK-052** — No detalhe do contrato, "Enviar pelo WhatsApp" abre `wa.me` do telefone do cliente com o link de assinatura no texto. O rótulo e o parágrafo acima permanecem. A rota `POST /api/contracts/:id/whatsapp` e o envio automático ao gerar o link não mudam. Branch `ajustes_gerais`, sem commit, a partir de `main` (`97726cf`). Sem aceite formal.
- **TASK-051** — Tabela pública de `/pacotes` sem a coluna Tempo. Entrou em `main` pelo PR #11 (`97726cf`). O texto a seguir foi escrito antes desse merge, na branch `ajustes_gerais`, em `5756091`. As colunas ficam Pacote, Valor Hora e Valor Total. Os sete preços não mudaram. Abaixo de 640 px o cabeçalho permanece visível e as colunas ocupam 36%, 30% e 34% da tabela, com texto em `clamp` pela largura da tela. O cadastro interno em `/painel/pacotes` não mudou. `npm run typecheck -w @eletrorent/web` passou neste encerramento. No browser local, 320 px, 390 px e 430 px mostraram o cabeçalho, sem corte de texto e sem rolagem horizontal da página. O iPhone físico não foi reaberto depois da correção. Não há aceite formal. A publicação dessa tabela no site não foi conferida neste encerramento.
- **TASK-050** — Dev na máquina e produção no Railway, sem copiar cadastro de teste para a loja. Branch `ajustes_gerais`, commit `5756091`, a partir de `main` (`2683efc`). `APP_ENV=development` nesta máquina só abre o Supabase com `schema=dev`. `APP_ENV=production` só abre `schema=work`. `npm run db:migrate` cria o arquivo de estrutura no schema `dev` e recusa `work`. `npm run db:deploy` aplica esse arquivo na produção, sem linhas de locação, cliente ou moto. `GET /api/health` devolve `environment`. O schema `dev` recebeu as 10 migrações. Em 2026-11-10 o cadastro do Postgres local `veltroni` foi copiado para esse schema: 5 clientes, 3 motos, 7 pacotes, a loja, 21 contratos, 5 cobranças, 11 assinaturas, 12 mensagens e 232 auditorias. `Employee` permaneceu com o administrador criado pelo usuário. `npm run typecheck` passou. O PR #10 foi mergeado em `main` (`2384ae0`). O deploy observado foi `07028953-e475-4ce5-9f48-b0ae8cbdcc7a`. Esse log não mostrou `npm run db:deploy`. A migração `20261109220000_customer_address_parts` foi aplicada no schema `work` a partir desta máquina, com `CONFIRM_PRODUCTION=sim`, e as quatro colunas foram conferidas. O contrato não foi reaberto depois disso. Não há aceite formal. O detalhe está em `docs/ambientes.md`.
- **TASK-049** — Ajustes da branch `ajustes_gerais`, sem commit, a partir de `main` (`cc6d22f`). Período da nova locação com Horas antes de Diária. Lista de contratos com VL. Previsto, VL. Adicional e VL. Final, e filtro Adicional em todos, com valor adicional e sem valor adicional. Dashboards ganha o gráfico de colunas por dia da semana, abaixo do gráfico do período. Detalhe do contrato com cards Retirada, Devolução prevista e Devolução real. CPF do cartão no formato `000.000.000-00`. Título "Motos em operação" na mesma linha de base de "Ver todos". Páginas `/privacidade` e `/termos`, fora do menu. Cadastro de cliente com número, complemento, bairro e CEP, consulta ViaCEP e limpeza do endereço ao apagar o CEP. A migração `20261109220000_customer_address_parts` foi aplicada no Postgres local `127.0.0.1:5433`. `npm run typecheck` passou nos três pacotes depois do endereço; `npm run typecheck -w @eletrorent/web` passou de novo depois dos cards de horário. No browser local, `/privacidade` e `/termos` abriram e o menu público não as lista. As telas logadas não foram abertas. Não há aceite formal.
- **TASK-048** — Envio automático do link de assinatura, na mesma branch, sem commit. Ao salvar a nova locação, se a loja estiver configurada, o contrato deixa o rascunho, o link é gerado e a mensagem sai pelo WhatsApp do cliente. Sem esse cadastro, a reserva continua em rascunho e o aviso pede Configurações. Se a emissão falhar depois da reserva, a API responde `201` com `issueError`. No detalhe, gerar ou substituir o link também envia, sem checkbox. O reenvio do mesmo link continua manual. Sem credenciais da Meta, o histórico fica `NOT_CONFIGURED` e nada é marcado como enviado. `npm run typecheck` passou nos três pacotes. O fluxo logado não foi aberto. Não há aceite formal.
- **TASK-047** — Ajustes do site e do contrato. O código está em `8175ac2` e o registro da publicação em `96daff4`; os dois estão em `origin/main`. O Railway mantém o deploy `418eef0f-f6ed-4b43-b380-1d4b6cdba332`, com sucesso. O site público cobre a troca de tela até a foto da página decodificar, no máximo 5 segundos. O WhatsApp público usa `551148635501`, exibido como `11 4863-5501`. O placeholder do CPF na assinatura é `123.456.789.00`. A reserva criada avisa para o cliente assinar o contrato enviado pelo WhatsApp. No detalhe, os cards são Valor previsto, Adicional e Valor total, este último descontando `discountCents`. **Despesa Adicional** grava motivos, descrição e desconto e permanece no contrato. **Registrar devolução** pergunta **Sim** ou **Cancelar**; só **Sim** conclui a locação. A migração `20261109170000_contract_discount` foi aplicada no Postgres local `127.0.0.1:5433` e no schema `work` do Supabase. Não há aceite formal do conjunto. O usuário confirmou que a espera das fotos está funcionando. A tabela, o WhatsApp, o CPF, os cards e os botões da devolução continuam sem essa confirmação.
- **TASK-046** — Publicar o EletroRent. Os commits `5d0abdc` e `f26ddc6` estão em `origin/main`. O Railway publicou os dois. Depois do segundo, `GET /api/health` em `https://eletrorent-production.up.railway.app/api/health` respondeu `ok: true` e `service` `eletrorent`. O deploy desse commit registrou a região `us-east4-eqdc4a`. O domínio informado é `eletrorent.com.br`. Na HostGator, os servidores exibidos passaram a `fay.ns.cloudflare.com` e `randall.ns.cloudflare.com`. Na consulta feita em seguida ao DNS público, os servidores ainda eram `dns3.hostgator.com.br` e `dns4.hostgator.com.br`. O banco de produção é o Supabase, banco `eletrorent`, schema `work`. Não há aceite formal.

TASK-042 a TASK-045 já estão em `main`. O texto de cada uma abaixo foi escrito antes do merge correspondente.

- **TASK-044** — Renomear a marca exibida no site e no painel de ELETRORENT/Eletrorent para `EletroRent`, na branch `ajustes_diversos`, sem commit, a partir de `main` (`77009de`). Textos visíveis, SEO, WhatsApp pré-preenchido, `CONTRACT_COMPANY_NAME` (`EletroRent Locações`), nome fantasia padrão da loja e fallback na emissão. A grafia pedida é `EletroRent`, não tudo em maiúsculas. Pacotes npm, cookie `eletrorent_session`, Postgres e `service` do health permanecem `eletrorent`. `npm run typecheck` passou nos três pacotes depois da renomeação. Não há aceite formal. Perfil de loja já gravado não muda até ser editado.
- **TASK-045** — Tabela pública de `/pacotes` e rodapé de pacotes e suporte, na mesma branch, sem commit. Colunas Pacote, Tempo, Valor Hora e Valor Total, com as sete linhas e os valores pedidos em 2026-11-09 (1 hora `R$ 90,00`/`R$ 90,00` até 3 diárias+ `R$ 33,33`/`R$ 2.400,00`). O cadastro interno de pacotes não mudou. No desktop, `--ftr` iguala a escala do rodapé à de modelos, e a altura da seção coloca a linha verde na mesma posição da de modelos. O degradê de baixo da foto de pacotes é longo, para não formar uma faixa. O browser não foi aberto por esta sessão. `npm run typecheck` foi executado de novo no encerramento. Não há aceite formal.
- **TASK-042** — Site institucional. Entrou em `main` pelo PR #5 (`1a45538`). O texto a seguir foi escrito antes desse merge. Site institucional na branch `criar_pagina_web`, sem commit, a partir de `61b5408`. Telas públicas em `/`, `/modelos`, `/pacotes` e `/suporte`, sem cadastro, reserva ou pagamento. Login em `/acesso-interno` e `/login`. Painel em `/painel`. Cadastro de pacotes em `/painel/pacotes`. No encerramento, `npm run typecheck` passou nos três pacotes. No browser local, a inicial ficou com uma foto, a de modelos mostrou a X13 e o painel, e a de pacotes mostrou tipo, tempo e valor, inclusive `R$ 240,00` e `R$ 800,00`. `/acesso-interno` abriu o login existente e `/painel` sem sessão foi para `/login`. Nenhuma senha foi enviada. Não há aceite formal. Conferir antes de publicar: 2 diárias (`R$ 900,00`) e 3 diárias+ (`R$ 800,00`) estão abaixo de 1 diária (`R$ 1.000,00`), como informado no pedido.
- **TASK-043** — Ajuste visual das quatro páginas públicas aos prints de referência, na branch `ajustar_layout_pagina_web`, sem commit, a partir de `1a45538`. Só `apps/web/src/site/` e a dependência `@fontsource/poppins` mudaram. Textos, preços, rotas e links `wa.me` continuam os de `content.ts`. As fotos foram geradas de novo em 1280x720 (modelo em 1152x864). Depois, a pedido, o cabeçalho ficou igual nas quatro páginas, fontes e imagens diminuíram, a barra de rolagem interna saiu e o layout passou a se ajustar à largura e à altura da tela, sem `zoom` nem escala global (ver `docs/arquitetura.md`). Na inicial, o fundo desfocado atrás do título saiu: a foto aparece sob um degradê medido no print, maior e mais clara (`brightness(1.15)`, `contrast(0.94)` e um realce SVG), sem escurecer o topo nem o chão. Em janelas mais largas que 16:9, como 1920x920, uma cópia espelhada da mesma foto preenche o espaço entre o texto e a foto principal; a linha vertical que aparecia na emenda saiu com 2 px de sobreposição e o filtro aplicado às duas fotos juntas, conferido por pixel em 1920x920. O card de modelos ganhou foto nova (`bike-card.webp`, 864x648, fundo verde-azulado), e calendário, atendente, textos e a seta do botão do suporte foram medidos e aproximados do print. A moto do card ficou cerca de 7% menor que no print para o retrovisor não passar da borda do card. Critérios conferidos no browser local, com iframes do tamanho exato: em 1920x1080, 1600x900, 1366x768, 1440x900, 1280x720, 2560x1080 e 1024x768, as quatro páginas ficaram sem rolagem vertical nem horizontal, sem sobreposição de textos e sem texto sob o cabeçalho; em 768x1024 e 390x844, sem rolagem horizontal; capturas em 1920x1080, 1366x768, 1440x900, 768x1024 e 390x844; menu mobile abre em 390 px; dois links de WhatsApp e os cinco links do cabeçalho em cada página. A comparação por sobreposição com os prints foi feita antes da troca do `zoom` pelas unidades e não foi refeita. `npm run typecheck` e `npm run build -w @eletrorent/web` passaram. Não há aceite formal. Pendente: fotos com 2560 px ou mais para telas retina e 1920 px. Em 16:10, como 1440x900, a inicial fica limitada pela largura e sobra uma faixa vazia abaixo do rodapé.

## Implementadas nesta branch, sem commit

TASK-031 a TASK-041 entraram em `main` pelo PR #4 (`61b5408`). O texto dos itens abaixo foi escrito antes desse merge.

- **TASK-031** — Na tela Dashboards, os cinco cartões de situação e o botão Atualizar saíram. Data, situação, tipo e os atalhos de período disparam a consulta na hora. `GET /api/reports` ainda devolve `byStatus`.
- **TASK-032** — Na tela de pacotes, a lista vai do menor valor para o maior. Empate de valor fica em ordem de nome.
- **TASK-033** — O cadastro de pacote saiu do quadro fixo. O botão "Cadastrar Pacote" abre esse formulário em popup.
- **TASK-034** — Depois de salvar a motocicleta, o OK da confirmação volta para a lista de motos.
- **TASK-035** — O campo Diária (R$) saiu da ficha da motocicleta e a coluna Diária saiu da lista. A coluna `dailyRateCents` permanece. Moto nova grava `0`. O valor da locação fica na nova locação e nos pacotes.
- **TASK-036** — A lista de contratos filtra por contrato, cliente, moto, data e valor, com o status por último. A lista atualiza ao mudar qualquer filtro. A moto é uma seleção das motos cadastradas. O botão Limpar zera todos.
- **TASK-037** — A equipe fica em uma linha por pessoa, com editar e excluir. O cadastro abre em popup. Administrador, gerente e atendente mantêm a visibilidade e os bloqueios já existentes.
- **TASK-038** — O painel lista as motos locadas, reservadas e aguardando assinatura, com saída, devolução e atalho `wa.me` do cliente.
- **TASK-039** — Cada pacote tem o valor da hora adicional. No painel, a devolução atrasada mostra o tempo e o valor proporcional dessa hora do pacote do contrato. Pacote antigo fica sem o valor até ser editado.
- **TASK-040** — Registrar devolução pergunta se existe cobrança adicional. Só Sim abre o popup dos motivos. Não finaliza a devolução. No formulário, o atraso traz início, fim e tempo do contrato; a retirada pede só o valor. Uma descrição vale para todos e o total soma as linhas.
- **TASK-041** — No painel, a moto em locação tem o botão Devolver, que abre o contrato daquele cliente.

Para o teste local da devolução, o contrato VL-00011 ficou `ACTIVE` e a moto X131001 ficou `RENTED`. O VL-00016 voltou a `CANCELLED` e a moto PKG1003 ficou `AVAILABLE`. Isso é dado local, não está no Git.

Nada abaixo foi commitado na sessão em que foi escrito. A branch daquele texto é `ajustes_gerais_2`, no mesmo commit de `main` (`534baee`). TASK-023 a TASK-030 já estão em `main` pelo PR #3 (`93afc80`).

- **TASK-023** — Farol de status na lista e no detalhe do contrato: amarelo para rascunho, âmbar para aguardando assinatura, verde para em locação, verde para devolvida e vermelho para cancelada. No browser, a lista mostrou âmbar, vermelho e verde; o filtro de canceladas continuou funcionando. Não havia rascunho nem em locação nessa base na primeira conferência. O painel depois passou a listar só contratos ativos, então o farol dele aparece em "Em locação".
- **TASK-024** — Link de assinatura com 10 minutos, contados da geração. A página pública mostra o cronômetro. Sem assinatura, o contrato é cancelado com o motivo de tempo expirado e a moto reservada volta a ficar disponível. Link antigo, sem `signatureDueAt`, não entra na regra. `npm run typecheck` passou. Uma transação desfeita conferiu o cancelamento, o motivo, a liberação da moto e a preservação de prazo futuro ou de link antigo. No browser, o cronômetro apareceu e, ao zerar um prazo encurtado de teste, a página e o detalhe mostraram o motivo. O contrato desse teste voltou a aguardar assinatura e a moto voltou a reservada. `prisma migrate deploy` aplicou `20261108003000_signature_due_at` no Postgres local. `prisma generate` falhou com `EPERM` ao trocar o engine, com o arquivo em uso.
- **TASK-025** — Na nova locação, o valor se chama "Valor Pacote (R$)" nas horas e "Valor Diária (R$)" na diária. Com o período em "Selecione", o rótulo continua "Valor (R$)". As duas trocas foram abertas no browser. Nada foi gravado.
- **TASK-026** — O painel, ao falhar, respondia "Erro interno. Tente novamente." O log da API mostrou `P1001` em `dashboard.ts`, com várias contagens em paralelo, e o Postgres local registrou winsock 10054. A consulta passou a usar uma conexão e repete uma vez nesse erro. Depois da alteração, o painel aberto a partir de Contratos carregou. A falha original não foi reproduzida de novo.
- **TASK-027** — Troca de senha em popup, com senha atual e nova senha duas vezes. Administrador, gerente e atendente podem trocar a própria senha. No browser: campos vazios, confirmação diferente e senha atual errada foram recusados. Um atendente temporário recebeu 422 "A senha atual não confere" em vez de bloqueio por papel. Esse acesso foi excluído pela tela de equipe. Nenhuma senha real foi trocada.
- **TASK-028** — Tela `/dashboards`, no menu abaixo de Painel. Filtros de data, situação e tipo. Faturados somam em locação e devolvidas pela data de retirada. A tela mostra valor, quantidade, ticket, caução, situação, horas, diárias, modelo, cliente, pacote e a lista. O gráfico de linhas fica abaixo dos cards, com Dia, Mês e Ano, área em degradê e valor sobre os pontos com faturamento. No browser, este mês mostrou R$ 7.680,00 em 7 locações; horas reduziu para R$ 480,00 em 2; mês e ano concentraram o total do recorte. O gráfico foi reaberto depois da curva suave e dos rótulos.
- **TASK-029** — O painel substitui "Contratos recentes" por "Contratos ativos" e lista só `ACTIVE`. No browser, o cartão de em locação marcava 1 e a lista mostrava só VL-00011.
- **TASK-030** — Pacotes cadastrados em uma linha, com lápis verde e lixeira vermelha. Editar abre popup preenchido. Excluir pede confirmação. No browser, a edição de um pacote de 3 horas abriu com nome, horas e valor; foi cancelada sem gravar. A confirmação de exclusão não foi clicada.

TASK-018 a TASK-022 estão em `main` pelo merge do PR #2 (`534baee`). TASK-014 a TASK-017 estão em `main` pelo merge do PR #1. O texto antigo que as tratava como não commitadas não foi reescrito item a item.

## Inventário presente

Estes fluxos têm endpoint e tela:

- Login, logout e sessão para `ADMIN`, `GERENTE` e `ATTENDANT`.
- Painel com contagens, valor das locações ativas e seis contratos recentes. Na branch `ajustes_gerais_3`, esse painel foi substituído pelas TASK-038, TASK-039 e TASK-041. O texto abaixo deste inventário, quando fala do painel antigo, não descreve essa branch.
- Cliente: busca, criação, edição e exclusão bloqueada se houver contrato.
- Moto: busca, filtro por status, criação, edição e exclusão bloqueada se houver contrato. Código, placa e chassi em maiúsculas.
- Contrato: rascunho que reserva a moto, prévia, emissão de link, substituição de link, cópia do link, reenvio WhatsApp, cancelamento com motivo e devolução.
- Página pública com o cartão do contrato, desenho da assinatura e aceite. Não há botão Imprimir.
- Configurações da loja, com gravação só de administrador, e aviso do estado das credenciais de WhatsApp.
- Equipe: criar, editar e excluir, com a visibilidade e os bloqueios descritos em TASK-019. O último administrador ativo é protegido.
- WhatsApp Cloud API com registro `SENT`, `FAILED` ou `NOT_CONFIGURED`.
- `AuditLog` gravado nas operações de login, cadastro, contrato, equipe e loja.

## Parcialmente implementado

- **WhatsApp.** O cliente HTTP, o histórico e as mensagens da interface estão implementados. O envio real depende de `WHATSAPP_TOKEN` e `WHATSAPP_PHONE_NUMBER_ID`. O booleano `whatsappConfigured` só diz que as duas strings não estão vazias; não há chamada de teste à Meta.
- **Auditoria.** A escrita existe. Não há `GET` nem página. Conferido em `apps/api/src/routes/` e `apps/web/src/pages/`.
- **Listagens.** Busca e filtro existem. Clientes e motos usam `take: 100`. A lista de contratos desta branch corta em 100 depois do filtro de código e valor. Não há parâmetro de página.
- **Painel.** A API devolve contagem de rascunho, concluído e cancelado. Na branch `ajustes_gerais_3`, a tela não cria cartão para essas três. A faixa mostra a frota e os contratos aguardando assinatura.
- **Atraso de devolução.** O detalhe compara a data local do browser com `expectedEndDate` e avisa que nenhuma diária extra foi lançada. Na branch `ajustes_gerais_3`, o painel e o popup de devolução calculam a hora adicional do pacote. Esse aviso do detalhe não faz esse cálculo.
- **CNH.** Campo opcional, aviso no formulário de locação e texto "não informada" quando falta. A emissão não bloqueia.
- **Assinatura.** O PNG, o IP e o user-agent são gravados. `present.ts` devolve o IP só no contrato interno. O user-agent não sai em nenhum dos dois JSON.
- **Enum `PENDING`.** Existe em `MessageStatus` e no rótulo compartilhado. `recordSend` não grava esse status.
- **Impressão.** `SignPage.tsx` não chama mais `window.print`. O CSS de impressão em `apps/web/src/index.css` permanece.

## Fora do produto, já declarado ou ausente no código

- Credencial real de WhatsApp até alguém preencher o ambiente. O `README.md` e `.env.example` dizem que, sem isso, nada é marcado como enviado.
- Certificado ICP-Brasil. O `README.md` diz que a assinatura não o substitui, e não há cliente desse tipo no código.
- Envio de e-mail. O e-mail do cliente é só um campo opcional do cadastro. Não há módulo de correio.
- Gateway de pagamento. A caução é valor informado e texto de contrato. A cláusula 5 de `apps/api/src/services/contractText.ts` diz que não há cobrança automática de diária excedente.
- Cadastros de exemplo. O `README.md` diz que não há, e não há seed do Prisma.

Não há, nesta sessão, pedido para construir esses itens.

## Próximas tarefas

A publicação do site está em TASK-046. Os débitos abaixo continuam sem ordem de entrega.

## Débitos técnicos

- **TASK-001** — Não há testes automatizados. Busca por `*.test.*` e `*.spec.*` não achou arquivos, e não há script de teste nos `package.json`.
- **TASK-002** — Não há pasta `.github/` nem configuração de ESLint ou Prettier.
- **TASK-003** — `AuditLog` é só escrita.
- **TASK-004** — Funcionário que abriu contrato não é excluído. Há desativação. Quem não abriu contrato pode ser excluído por administrador ou gerente.
- **TASK-005** — Não há `PATCH` de contrato. Datas, diária, caução, cliente, moto e observação ficam como na criação.
- **TASK-006** — Listagens limitadas a 100, sem paginação.
- **TASK-007** — `MessageStatus.PENDING` não é usado pelo envio.
- **TASK-008** — Os limites em `apps/api/src/routes/auth.ts` e `apps/api/src/routes/public.ts` não configuram store compartilhado.
- **TASK-009** — Não há fluxo de recuperação de senha. Conferidas as rotas de `auth.ts` e as páginas.
- **TASK-010** — Helmet é criado com `contentSecurityPolicy: false` em `apps/api/src/app.ts`.
- **TASK-011** — `embedded-postgres` está declarado como `18.6.0-beta.19` na raiz.
- **TASK-012** — O aviso de devolução atrasada usa a data local do browser (`todayIso` em `ContractDetailPage.tsx`), enquanto o contrato guarda data civil em UTC.
- **TASK-013** — `docs/PRODUCAO.md` existe na branch `publicar_app` e o `README.md` aponta para ele. O arquivo descreve o procedimento. O site continua sem publicação.

## Concluídas

Nada desta branch foi commitado, mergeado ou publicado.

- **TASK-014** — Cartão do contrato na branch `ajustar_layout_tela_de_contrato`: cabeçalho Eletrorent Locações, locatário, equipamentos, total, três seções, linhas sob os títulos e aviso de assinatura na página pública. Conferido no browser em um contrato público já existente. Não é aceite formal.
- **TASK-015** — Campo "Valor pago (R$)" no cadastro da moto, coluna `assetValueCents` e migração `20261107192400_motorcycle_asset_value`. Na branch `ajustes_gerais`, a frase de roubo usa esse valor. Isso ainda não foi commitado.
- **TASK-016** — Item "Nova Locação" no menu, abaixo de Clientes, para `/contratos/novo`. Botão "Nova locação" removido da lista de contratos.
- **TASK-017** — Linha "Disponíveis" na frota do painel, abaixo de Locadas. A contagem já existia na API. A tela logada não foi aberta nesta verificação.

## Investigação não feita

- Conteúdo de `apps/api/.env`. Não foi aberto.
- Qual banco esta máquina está executando agora.
- Se existe deploy, domínio ou backup em operação.
- Proteção da branch `main` no GitHub.
- Abertura logada do painel e do menu "Nova Locação".
