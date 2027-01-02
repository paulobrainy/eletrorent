# Arquitetura

Em 2026-11-26, a branch de trabalho é `ajuste_tabela_preço`, neste commit, a partir de `main` (`181e57e`), ainda sem merge ou publicação. Nesta consulta, `origin/main` está em `181e57e`.

## Acréscimos de 2026-11-26 — preços, Bluetooth e logo

Na branch `ajuste_tabela_preço`, neste commit, a partir de `main` (`181e57e`). Mudaram `apps/web/src/site/content.ts`, `SitePackagesPage.tsx`, `SiteModelsPage.tsx`, `SiteLayout.tsx` e `site.css`. Entrou o arquivo `apps/web/src/site/assets/logo.png`. Não há mudança de banco, rota, cálculo nem `schema.prisma`. O schema `work` não foi alterado nesta etapa.

- A linha de 1 hora da tabela pública passa a `R$ 180,00` no valor da hora e no total. A tabela ganha Valor Diária entre Valor Hora e Valor Total. As quatro linhas de hora mostram "-". 1 Diária mostra `R$ 700,00`, 2 Diárias mostra `R$ 500,00` e 3 Diárias + mostra `R$ 433,33`. Valor Hora e Valor Total das outras linhas permanecem os do acréscimo de 2026-11-23, salvo a troca de 1 hora. O cadastro interno em `/painel/pacotes` não mudou. Em 2026-11-26, `http://localhost:5174/pacotes` mostrou as sete linhas em 1440×900, 390×844 e 320×700, sem rolagem horizontal.
- `/modelos` lista Conectividade com o valor Bluetooth, abaixo da autonomia. A descrição da página também cita Bluetooth. No desktop, o espaço entre as linhas e a margem do botão de WhatsApp ficam menores para a lista e o botão continuarem dentro da seção. Em 2026-11-25, a linha foi vista em 1440×900, 1920×1080, 1024×768 e 390×844.
- O cabeçalho do site deixa de juntar `icon.svg`, o nome EletroRent e a legenda "LOCAÇÃO DE MOTOS ELÉTRICAS". Passa a mostrar só `logo.png`. O rodapé de `/modelos`, `/pacotes` e `/suporte` usa a mesma imagem. A página inicial continua sem essa marca no rodapé. `BrandLockup`, usado no painel, no login e na assinatura, não mudou. Em 2026-11-26, o cabeçalho foi visto em `/` a 1440×900 e em `/modelos` a 390×844. O rodapé foi visto em `/modelos`.

## Acréscimos de 2026-11-23 — cláusula do capacete e tabela pública de pacotes

Na branch `ajustes_gerais`, neste commit, a partir de `main` (`acc1073`). Mudaram `packages/shared/src/contractSheet.ts` e `apps/web/src/site/content.ts`, além da documentação. Não há mudança de tabela, coluna, rota nem cálculo. O schema `work` não foi alterado nesta etapa.

- A cláusula do capacete em `contractRuleSections` passa a "É recomendável o uso de capacete para a condução de scooter elétrica." A cláusula do peso continua "É obrigatório respeitar o peso da moto conforme a descrição do equipamento." O cartão desenha `contractRuleSections` na hora, então mostra a frase nova. O `termsSnapshot` já gravado só muda quando o link é gerado de novo. No detalhe, um contrato `AWAITING_SIGNATURE` cujo snapshot não bate com o texto atual mostra o aviso para gerar um novo link. Essa tela não foi aberta.
- A tabela pública de `/pacotes` fica com sete linhas: 1 hora `R$ 150,00` / `R$ 150,00`; 2 horas `R$ 125,00` / `R$ 250,00`; 3 horas `R$ 100,00` / `R$ 300,00`; 5 horas `R$ 75,00` / `R$ 375,00`; 1 Diária `R$ 29,17` / `R$ 700,00`; 2 Diárias `R$ 20,83` / `R$ 1.000,00`; 3 Diárias + `R$ 18,06` / `R$ 1.300,00`. A linha de 10 horas saiu. O cadastro interno em `/painel/pacotes` não mudou. Em 2026-11-17, `http://localhost:5174/pacotes` mostrou essas sete linhas em 965 px e em 390 px, sem rolagem horizontal. Em 2026-11-23, `npm run typecheck` passou de novo nos três pacotes. O browser não foi reaberto.

## Acréscimos de 2026-11-17 — layout dos três cards da página inicial

Na branch `ajustar_laryout_tela_inicial_web`, sem commit, a partir de `main` (`b31c2c1`). Só `apps/web/src/site/SiteHomePage.tsx`, `apps/web/src/site/site.css` e `apps/web/src/site/icons.tsx` mudaram, além da documentação. Não há mudança de tabela, coluna, rota nem cálculo. O schema `work` não foi alterado nesta etapa.

- O contêiner dos três cards da página inicial (`[aria-label="Conheça a EletroRent"]`) usa `left: 21u`, `right: 17u`, `top: 396u`, `height: 123u`, `gap: 13u` e proporções `342 : 302 : 316` a partir de 1024 px, com borda `1px solid rgba(204, 228, 236, 0.14)` e `border-radius: 10u`. O `::before` de brilho radial verde em `.site-card:not(:first-child)` saiu. Cabeçalho, hero, menu, rodapé, textos e links não mudaram.
- Em **Nossos Modelos** (`.site-card--models`), `ScooterIcon` recebe a variante opcional `variant="card"` (`25u × 20u`, voltada para a esquerda, preservando o ícone padrão no cabeçalho e em `/modelos`), descrição em `9.5u` / `leading 13u`, botão *ghost* de `148u × 24u` e `bike-card.webp` em `184u × 138u` (`right: 1u`, `top: -13.5u`), preservando o recorte diagonal verde-sálvia à direita da moto. O degradê escuro-esverdeado parte da traseira da moto e decai em três terços até zerar na base escura `#030b10` na borda esquerda, tanto abaixo quanto acima de 1024 px.
- Em **Nossos Pacotes** (`.site-card--packages`), o fundo usa `#041018` com faixa diagonal sutil em ardósia escuro, `<Tag>` fica espelhado horizontalmente (`-scale-x-100`, `24u × 24u`), o botão *ghost* mede `137u × 24u` e `CalendarClockArt` (`81u × 81u`) desenha as argolas recortando o topo e a barra interna verde-lima por `<mask>`, divisória horizontal branca, grade com cantos `┌` nas cinco células visíveis e relógio com anel bipartido branco/verde-lima.
- Em **Suporte** (`.site-card--support`), o fundo `#020f17` recebe à direita um painel SVG escuro esverdeado de ombro curvo e lateral diagonal (`#13262D → #0C1C22 → #192F2E`), `<Headset>` em `28u × 25u`, botão sólido de WhatsApp (`179u × 33u`, `#a7f647 → #c1f979`, sem sombra neon externa, com ícone de `20u × 20u`) e `AgentArt` (`67u × 89u`) com arco, conchas, rosto oval com mecha de cabelo, boca curva sutil, microfone à direita, pescoço, gola em `V` e ombros fechados na base.

## Acréscimos de 2026-11-17 — devolução, botão OK e fundo dos cards

Entrou em `main` pelo PR #18 (`b31c2c1`, commit `5cfa109`), a partir de `f284966`. Não houve mudança de tabela, coluna nem cálculo. O brilho radial dos cards descrito abaixo é substituído na branch `ajustar_laryout_tela_inicial_web`.

- Depois do Sim em Registrar devolução, se `POST /api/contracts/:id/complete` grava, o popup diz "A moto foi devolvida com sucesso." O OK abre `/contratos`. Se a gravação falha, a tela permanece no contrato e mostra o erro.
- O OK desse popup e o OK do item da locação usam a classe `btn-ok`, com largura mínima de 5.875rem. Na página de login, um botão com essa classe mediu 94 por 44 px, a mesma medida do botão Cancelar. Limpar mediu 79 por 44 px. Os formulários logados não foram abertos.
- Nos cards Pacotes e Suporte da página inicial, um `::before` desenha um brilho radial verde atrás do ícone. O card Modelos não recebe essa camada. O verde dele continua o da foto. O usuário informou que as faixas sólidas desenhadas antes não ficaram iguais ao print. Esta versão do brilho não teve nova confirmação.

## Acréscimos de 2026-11-15 — busca, peso e o J da página inicial

Na branch `ajustes_gerais`, sem commit, a partir de `main` (`2008c2e`).

- A lista de clientes consulta `GET /api/customers?q=` cerca de 200 ms depois de cada digitação. O botão Buscar saiu. A API continua buscando nome, CPF ou telefone.
- No item da nova locação, o campo Cliente é um texto com seta à direita. A lista abre por cima do formulário e filtra o nome, sem diferenciar acento. A segunda linha continua travada no cliente da primeira.
- A moto ganha `maxWeightKg`, inteiro de 1 a 1000 no cadastro, com rótulo "Peso (kg)". A migração `20261114220000_motorcycle_max_weight` só adiciona a coluna, com default 0. Ela foi aplicada no schema `dev`. O schema `work` não a recebeu. Moto já gravada fica em 0 até ser editada.
- No contrato, cada equipamento com peso maior que zero mostra "Peso máximo permitido: N kg". A seção "1. REGRAS DE USO E SEGURANÇA" ganha a cláusula "É obrigatório respeitar o peso da moto conforme a descrição do equipamento." Link já emitido guarda o texto anterior até ser gerado de novo.
- Em "de um jeito diferente!", o gancho do "j" deixa de ser cortado pelo recorte do degradê. Abaixo de 1024 px, o traço verde fica abaixo desse gancho. O restante da página inicial não mudou.

## Acréscimos de 2026-11-11 — atraso no horário de São Paulo

O PR #15 entrou em `main` (`dc7e538`), a partir do commit `a2058f4`. O card Adicional continua somando `ContractCharge.amountCents`. No motivo de atraso, `saveContractCharges` grava de novo esse valor com `extraHourChargeCents`. O vencimento deixa de usar o fuso do servidor e passa a usar `America/Sao_Paulo`, em `zonedDateTimeMs`. Uma cobrança já gravada não muda até a despesa adicional ser confirmada outra vez. Não há migração nova. Em 2026-11-11, `dev` e `work` tinham as mesmas 11 migrações e as mesmas colunas. `npm run db:deploy` no schema `work` informou que não havia migração pendente. O processo publicado no Railway não foi conferido depois do merge.

## Acréscimos de 2026-11-10 — vários itens na locação

O texto abaixo foi escrito antes do PR #12. Esse PR entrou em `main` (`a053aa2`). A migração `20261110210000_contract_items` foi aplicada no schema `work` em 2026-11-11, a partir desta máquina. Nenhuma linha de cadastro foi copiada.

- A nova locação abre só com "Adicionar Item". O formulário fica num popup, com os botões OK, Limpar e Cancelar, nessa ordem. OK grava a linha na tabela local. "Reservar e Enviar" aparece depois da primeira linha. Há no máximo 10 motos, sem repetir. Da segunda linha em diante o cliente fica travado no cliente da primeira; mudar o cliente da primeira atualiza as linhas já escolhidas. O `POST /api/contracts` manda todas as motos e usa período, pacote, valor, caução e observação da primeira linha. O OK do aviso abre `/contratos/:id`.
- `Contract.motorcycleId` continua sendo a primeira moto. Cada moto vira uma linha `ContractItem`. Contrato antigo, sem essas linhas, segue como uma moto. Criar reserva todas. Assinar passa todas a `RENTED`. Cancelar, concluir ou expirar a assinatura libera as que nenhum outro contrato aberto ainda segura. A consulta e a exclusão da moto também enxergam `ContractItem`.
- O valor da locação é `contractRentalCents`: o total do pacote multiplicado pela quantidade de motos. A frase de roubo, furto ou perda total soma `assetValueCents`. Com uma moto, a linha de equipamento do texto continua `1x` marca e modelo. Com mais de uma, há uma linha por moto e o total soma essas linhas.
- No detalhe, o card Desconto fica depois de Adicional e usa `discountCents`. Valor total é previsto mais adicional, menos desconto, sem ficar abaixo de zero. A caução continua de fora. A lista ganha VL. Desconto depois de VL. Adicional; célula vazia quando o desconto é zero. O nome do cliente no cabeçalho do detalhe não repete as motos. Elas seguem no cartão e na coluna da lista.
- `GET /api/reports` calcula cards, gráficos e a lista do recorte com locação vezes a quantidade de motos, mais cobranças, menos desconto. A caução continua a soma de `depositCents`.
- "Enviar pelo WhatsApp" abre `wa.me` do telefone do cliente com o link de assinatura no texto. Sem link, o botão fica desabilitado, com o mesmo rótulo. `POST /api/contracts/:id/whatsapp` e o envio automático não mudam.
- Na assinatura, o CPF é formatado enquanto a pessoa digita, no placeholder `123.456.789-00`. A API continua comparando só os dígitos.
- Abaixo de 1024 px, trocar de rota no painel zera o deslocamento e, por 100 ms, limita o zoom do viewport. Texto de `input`, `select` e `textarea` fica em 16 px. O desktop permanece em 14 px.
- A seção "1. REGRAS DE USO E SEGURANÇA" ganha a cláusula "É obrigatório o uso de capacete para a condução de scooter elétrica." O cartão e o texto congelado na próxima emissão usam essa cláusula. Link já emitido guarda o texto anterior até ser gerado de novo.

## Acréscimos de 2026-11-10 — produção e tabela de pacotes

O PR #10 entrou em `main` (`2384ae0`). O deploy observado no Railway foi `07028953-e475-4ce5-9f48-b0ae8cbdcc7a`, com sucesso. O log desse deploy mostrou o passo de start `npm run start` e não mostrou `npm run db:deploy`. `GET /api/contracts/:id` respondia 500 porque a coluna `Customer.streetNumber` não existia no schema `work`. A migração `20261109220000_customer_address_parts` foi aplicada nesse schema a partir desta máquina, com `CONFIRM_PRODUCTION=sim`. A consulta seguinte listou `streetNumber`, `complement`, `district` e `zipCode`. O contrato não foi reaberto depois disso.

A tabela pública de `/pacotes` entrou em `main` no PR #11 (`97726cf`). Ela ficou com Pacote, Valor Hora e Valor Total. A coluna Tempo saiu. Abaixo de 640 px o cabeçalho permanece visível e as três colunas usam 36%, 30% e 34% da tabela, com texto em `clamp` pela largura da tela. O cadastro interno em `/painel/pacotes` não mudou. No browser local, a tabela foi conferida em 320 px, 390 px e 430 px, sem corte de texto e sem rolagem horizontal da página. O iPhone físico não foi reaberto depois dessa correção.

## Acréscimos de 2026-11-09 — ajustes gerais, sem commit

Na branch `ajustes_gerais`. Nada desta lista foi commitado, mergeado ou publicado.

- Ao salvar a nova locação, se a loja passa em `storeProfileSchema`, `POST /api/contracts` emite o link e envia o WhatsApp. Sem a loja, a reserva fica `DRAFT`. Se a emissão falha depois da reserva, a resposta é `201` com `issueError`. `POST /api/contracts/:id/issue` também envia sempre. O checkbox saiu. O reenvio do mesmo link continua em `POST /api/contracts/:id/whatsapp`.
- O período da nova locação lista Horas e depois Diária.
- A lista de contratos troca a coluna Valor por VL. Previsto, VL. Adicional e VL. Final. Previsto é o valor da locação. Adicional soma `charges`. Final é previsto mais adicional, menos `discountCents`, sem ficar abaixo de zero. O filtro Valor continua comparando o previsto. O filtro Adicional aceita todos, com valor adicional (`additional=1`) e sem valor adicional (`additional=0`). Com adicional exige alguma cobrança com `amountCents` maior que zero.
- Em Dashboards, abaixo do gráfico de faturamento no período, um gráfico de colunas soma o mesmo valor pela data de retirada, de segunda a domingo.
- No detalhe do contrato, os cards de horário são Retirada, Devolução prevista e Devolução real. A real usa `completedAt`. Sem devolução, o texto é "Ainda não devolvida". O pacote permanece no mesmo grupo.
- No cartão do contrato, o CPF abaixo do locatário usa `formatCpf` (`000.000.000-00`). O texto congelado em `contractSheetPlainText` continua só com dígitos.
- O cabeçalho "Motos em operação" alinha o título e "Ver todos" na mesma linha de base.
- `/privacidade` e `/termos` são rotas públicas, fora de `siteNav`. No browser local, as duas abriram. Não estão no site publicado.
- O cliente ganha `streetNumber`, `complement`, `district` e `zipCode`, na migração `20261109220000_customer_address_parts`. `prisma migrate deploy` aplicou essa migração no Postgres `veltroni`, schema `public`, em `127.0.0.1:5433`. O schema `work` recebeu essas colunas em 2026-11-10, no acréscimo dessa data. O CEP completo consulta a ViaCEP e preenche logradouro e bairro. O endereço consulta a ViaCEP em Praia Grande - SP e, se houver um único CEP, preenche CEP e bairro. Vários CEPs não escolhem um. Apagar o CEP limpa endereço, número, complemento e bairro. O endereço mostrado no contrato junta rua, número, complemento, bairro e CEP por `customerAddressLine`.

## Acréscimos de 2026-11-09 — site, assinatura e devolução

No commit `8175ac2`, enviado para `main`.

- O site público espera a foto da tela antes de mostrá-la. `SiteLayout.tsx` pré-carrega as imagens de `pageImages` e cobre a página com `.site-wait` até o `decode`, ou por 5 segundos. Inicial usa `hero.webp` e `bike-card.webp`; modelos usa `modelo.webp`; pacotes usa `pacotes.webp`; suporte usa `suporte.webp`.
- Os links públicos de WhatsApp saem de `WHATSAPP_PHONE` `551148635501`. O texto exibido é `11 4863-5501`. O atalho do painel continua o telefone do cliente.
- Na página pública de assinatura, o placeholder do CPF é `123.456.789.00`. O CPF do locatário não entra mais nesse placeholder.
- Depois de reservar, o aviso diz que a reserva foi criada e que o cliente precisa assinar o contrato enviado pelo WhatsApp. O OK ainda abre o contrato criado.
- No detalhe do contrato em andamento, os cards são Início, Fim, Pacote, Valor previsto, Adicional, Valor total e Caução. Adicional soma `charges`. Valor total é previsto mais adicional, menos `discountCents`.
- **Despesa Adicional** abre o formulário de motivos, descrição e desconto. **Confirmar** grava em `POST /api/contracts/:id/charges` e permanece na tela. **Registrar devolução** pergunta **Sim** ou **Cancelar**. **Sim** chama `POST /api/contracts/:id/complete`. **Cancelar** só fecha.
- `Contract.discountCents` entrou na migração `20261109170000_contract_discount`. `prisma migrate deploy`, a partir de `apps/api`, aplicou essa migração no Postgres local `veltroni` em `127.0.0.1:5433` e, depois, no schema `work` do banco `eletrorent` no Supabase.

## Acréscimos de 2026-11-09 — marca e tabela pública de pacotes

Na branch `ajustes_diversos`, sem commit. O nome exibido passou de ELETRORENT/Eletrorent para `EletroRent`, com essa capitalização. Pacotes npm `@eletrorent/*`, cookie `eletrorent_session`, usuário do Postgres e o campo `service` de `GET /api/health` não mudaram.

- Site, `index.html`, login, painel (`BrandLockup`, título e eyebrow) e mensagens `wa.me` usam `EletroRent`. `CONTRACT_COMPANY_NAME` em `packages/shared/src/contractSheet.ts` é `EletroRent Locações`. O perfil da loja criado pela primeira vez grava `tradeName` `EletroRent`; o fallback da emissão em `contracts.ts` é o mesmo texto. Um perfil já gravado não é reescrito.
- A tabela pública em `/pacotes` (`content.ts` e `SitePackagesPage.tsx`) passou a ter as colunas Pacote, Tempo, Valor Hora e Valor Total, com sete linhas: 1 hora `R$ 150,00` / `R$ 150,00`; 3 horas `R$ 100,00` / `R$ 300,00`; 5 horas `R$ 75,00` / `R$ 375,00`; 10 horas `R$ 70,00` / `R$ 700,00`; 1 diária `R$ 37,50` / `R$ 900,00`; 2 diárias `R$ 29,17` / `R$ 1.400,00`; 3 diárias+ `R$ 25,00` / `R$ 1.800,00`. O cadastro interno em `/painel/pacotes` não foi alterado.
- No desktop, o rodapé de pacotes e de suporte usa `--ftr`, a mesma escala de `--u` da página de modelos. A altura da seção dessas duas páginas compensa o `--hdr-print` de cada uma para a linha verde do rodapé começar na mesma posição da de modelos. Em pacotes, a foto cobre a seção e o escurecimento de baixo é um degradê longo, sem faixa curta no fim da imagem.

## Acréscimos de 2026-11-08 — layout do site público

Na branch `ajustar_layout_pagina_web`, sem commit. Só `apps/web/src/site/` mudou, além da dependência `@fontsource/poppins` em `apps/web/package.json`. Textos, preços, rotas e links `wa.me` continuam os de `content.ts`. O painel não foi alterado.

- O site usa Poppins, importada em `apps/web/src/site/site.css`. O visual fica em `site.css` e nas classes Tailwind das quatro páginas.
- Não há `zoom` nem escala global. Em `SiteLayout.tsx`, o `ResizeObserver` que ampliava a página saiu; a raiz é `<div data-page className="site-root">`.
- A partir de 1024 px, as medidas seguem os prints de referência convertidas em `calc(N * var(--u))`. `.site-root` é `container-type: inline-size`, então `100cqw` desconta a barra de rolagem. O cabeçalho e a página inicial usam `--k = clamp(0.9px, min(100cqw / 1024, 100svh / 602), 1.875px)`, o que deixa o cabeçalho igual nas quatro páginas. Modelos, pacotes e suporte definem `--u` próprio, de 1.25 px a 3 px, pela largura (638, 640 e 637) e pela altura abaixo do cabeçalho (380, 343 e 328). `--hdr-print` desconta, no `margin-top` de `#conteudo`, a altura do cabeçalho de cada print.
- Com largura sobrando, os elementos ficam presos à borda do print: os cards da inicial são uma linha flex, a foto da inicial e a do suporte ficam à direita, a tabela de pacotes fica a `23u` da direita e, em modelos, `.site-models__photo` cresce e `.site-models__text` centraliza no espaço restante.
- Abaixo de 1024 px, `html:has(.site-root)` usa `font-size: clamp(14px, 3.6vw, 16px)` e as medidas do site estão em `rem`.
- No desktop da inicial, `hero.webp` fica ancorada à direita, na escala do print, sob um degradê horizontal escuro (`#04161d`) que termina em `540u`. Uma cópia espelhada e decorativa (`aria-hidden`) encosta à esquerda da foto, com 2 px de sobreposição, e preenche a largura que sobra quando a janela é mais larga que 16:9. As duas ficam dentro de `.site-hero-photo`, que aplica `url(#site-hero-sharpen) brightness(1.15) contrast(0.94)`; o filtro SVG de realce está na própria `SiteHomePage.tsx`. Não há foto desfocada.
- `.site-root` tem `overflow-x: clip` e `min-height: 100vh`; a rolagem vertical é só a do navegador. `overflow-hidden` fica nos contêineres que recortam fotos.

## Acréscimos de 2026-11-08 — site institucional

Entrou em `main` pelo PR #5 (`1a45538`). O layout descrito aqui foi alterado pelo acréscimo anterior. O banco, o Prisma e a API não foram alterados.

- O mesmo SPA passa a abrir o site público em `/`, `/modelos`, `/pacotes` e `/suporte`, em `apps/web/src/site/`. Não há cadastro, reserva, pagamento nem link de login nesse menu.
- Cada tela tem um link `https://wa.me/551148635501` com texto pré-preenchido. O número exibido é `11 4863-5501`.
- O login da equipe continua em `LoginPage`. As rotas são `/acesso-interno` e `/login`. Com sessão, as duas redirecionam para `/painel`.
- O painel saiu de `/` para `/painel`. O cadastro de pacotes saiu de `/pacotes` para `/painel/pacotes`. Clientes, motos, contratos, dashboards, equipe e configurações permanecem nos caminhos anteriores. Sem sessão, essas rotas vão para `/login`.
- As fotos do site ficam em `apps/web/src/site/assets/` e são importadas pelo Vite. A página inicial usa uma foto só, `hero.webp`. A moto do card usa `bike-card.webp`.

## Acréscimos de 2026-11-08

Este bloco entrou em `main` pelo PR #3 (`93afc80`):

- O status do contrato na lista, no detalhe e nos contratos ativos do painel usa farol: amarelo para rascunho, âmbar para aguardando assinatura, verde para em locação, verde para devolvida e vermelho para cancelada.
- O painel, nesse acréscimo, listava só contratos `ACTIVE`. A branch `ajustes_gerais_3` substitui essa lista; ver o acréscimo seguinte. A consulta do painel deixou de abrir várias contagens em paralelo e repete uma vez se a conexão com o Postgres cair (`P1001` ou `P1017`).
- A emissão do link grava `signatureDueAt` para dez minutos depois. A página pública mostra o cronômetro. Se o prazo acaba sem assinatura, o contrato é cancelado com o motivo de tempo expirado, o token público permanece e a moto `RESERVED` volta a `AVAILABLE` quando nenhum outro contrato aberto a segura. Um link antigo, com `signatureDueAt` nulo, não entra nessa regra. A migração `20261108003000_signature_due_at` foi aplicada no Postgres local `127.0.0.1:5433`.
- `GET /api/reports` e a tela `/dashboards` agregam contratos pela data de retirada. O filtro padrão "Faturados" soma `ACTIVE` e `COMPLETED`. A tela também separa horas e diárias, modelo, cliente, pacote e desenha o faturamento por dia, mês ou ano.
- Na nova locação, o rótulo do valor é "Valor Pacote (R$)" nas horas e "Valor Diária (R$)" na diária.
- A troca de senha pede a senha atual daquele acesso e a nova senha duas vezes, num popup. Administrador, gerente e atendente podem trocar a própria senha. Atendente não altera papel nem situação do acesso.
- A lista de pacotes é uma tabela. Editar abre um popup. Excluir pede confirmação.

## Acréscimos de 2026-11-08 — ajustes gerais 3

Na branch `ajustes_gerais_3`, sem commit e sem merge. `npm run typecheck` passou no encerramento. `npx prisma migrate status`, a partir de `apps/api`, informou 8 migrações e o schema em dia no Postgres local `eletrorent` em `127.0.0.1:5433`. As migrações novas são `20261108175000_package_extra_hour` e `20261108180000_contract_charges`. O browser logado não foi aberto neste encerramento.

- O painel (`DashboardPage.tsx`, `GET /api/dashboard`) deixa os quatro cartões de valor e de contratos. A faixa conta motos disponíveis, reservadas, locadas, em manutenção e inativas, e contratos aguardando assinatura. A lista "Motos em operação" traz `DRAFT`, `AWAITING_SIGNATURE` e `ACTIVE`, com saída, devolução, pacote, placa e atalho `wa.me` quando o telefone tem 10 ou 11 dígitos. O atraso aparece só na locação `ACTIVE` já vencida na data e hora locais. O valor usa `extraHourChargeCents`. Sem hora adicional no pacote, o texto é "Hora adicional não informada". O botão Devolver existe só em `ACTIVE` e abre `/contratos/:id`. O faturamento continua em `/dashboards`.
- `RentalPackage.extraHourCents` é inteiro opcional. Pacote já gravado permanece nulo até ser editado. Criar ou alterar exige inteiro positivo, no máximo `100_000_00`. A lista de pacotes ordena pelo menor `priceCents` e, no empate, pelo nome. O cadastro sai do quadro fixo: o botão "Cadastrar Pacote" abre o formulário. O campo "Valor Hora Adicional (R$)" fica nos dois tipos.
- `extraHourChargeCents` arredonda `(hora em centavos * minutos) / 60`. Minuto incompleto não entra. Hora ou minutos não positivos dão zero.
- A devolução continua em `POST /api/contracts/:id/complete`, só a partir de `ACTIVE`. "Registrar devolução" abre a pergunta "Existe cobrança adicional?". Cancelar fecha sem gravar. O botão Não conclui a devolução sem cobrança. Sim abre o formulário. O motivo "Atraso na devolução" mostra início, fim e tempo lidos do contrato; o valor é só leitura e a API recalcula pela hora adicional do pacote. Sem essa hora, a gravação responde 409 `MISSING_EXTRA_HOUR`. "Retirada da Motocicleta" pede o valor digitado, no mínimo 1 centavo. Uma descrição, até 2000 caracteres, vale para o conjunto. Há até 20 linhas. O total soma as linhas. `POST /api/contracts/:id/charges` grava `ContractCharge` e `chargeDescription`, com auditoria `contract.charges`, e em seguida a tela conclui a devolução. O aviso antigo do detalhe, por data e sem diária extra automática, permanece.
- A ficha e a lista da moto não mostram mais a diária. A coluna `dailyRateCents` continua. Moto nova é gravada com `0`. O valor da locação segue o pacote.
- `GET /api/contracts` filtra cliente, moto e data no banco, e contrato e valor depois da leitura. A data entra se estiver entre a retirada e a devolução prevista. A tela aplica o filtro ao mudar o campo. Limpar zera todos. A moto é um `select` das motos cadastradas. O status fica por último. A resposta continua cortando em 100 itens; `total` segue sendo a contagem geral.
- A equipe fica uma linha por pessoa, com editar e excluir, e o cadastro abre em popup. As regras de administrador, gerente e atendente não mudaram de arquivo de rota.
- Em `/dashboards`, data, situação, tipo e os atalhos de período disparam `GET /api/reports` ao mudar. Os cinco cartões de situação e o botão Atualizar saíram da tela. A API ainda devolve `byStatus`.

## Visão geral

O ELETRORENT é o painel da equipe de uma loja de locação de motocicletas elétricas e, desde o PR #5, também o site público da loja. O cliente não tem login. No site, ele fala com a loja pelo WhatsApp. No contrato, recebe um link `/assinatura/:token`, lê o texto congelado e assina no navegador.

O sistema é um monorepo npm. O frontend chama a API no mesmo domínio, com cookie de sessão. A API grava tudo no PostgreSQL via Prisma. O único serviço externo implementado é a WhatsApp Cloud API da Meta, e ele fica desligado enquanto as credenciais de ambiente estiverem vazias.

Pontos de entrada:

- Browser: `apps/web/src/main.tsx` monta React, `BrowserRouter` e `AuthProvider`.
- API: `apps/api/src/index.ts` chama `createApp()` e escuta `PORT`.
- Banco local alternativo: `scripts/dev-db.mjs`.
- Primeiro administrador: `apps/api/src/scripts/create-admin.ts`.

## Tecnologias

Versões declaradas nos `package.json`. Não foram publicadas por esta sessão.

| Peça | Onde | Versão declarada |
|---|---|---|
| Node | `package.json` da raiz, campo `engines` | `>=20` |
| React / React DOM | `apps/web/package.json` | `^19.2.0` |
| React Router | `apps/web/package.json` | `^7.9.5` |
| Vite | `apps/web/package.json` | `^7.2.1` |
| Tailwind CSS | `apps/web/package.json` | `^3.4.18` |
| TypeScript | os três pacotes | `^5.9.3` |
| Express | `apps/api/package.json` | `^4.21.2` |
| Prisma / client | `apps/api/package.json` | `^6.18.0` |
| Zod | API e `packages/shared` | `^3.25.76` |
| bcryptjs | `apps/api/package.json` | `^2.4.3` |
| jsonwebtoken | `apps/api/package.json` | `^9.0.2` |
| express-rate-limit | `apps/api/package.json` | `^7.5.1` |
| helmet | `apps/api/package.json` | `^8.1.0` |
| esbuild | devDependency da API | `^0.25.11` |
| tsx | dependência da API | `^4.20.6` |
| concurrently | raiz | `^9.2.1` |
| embedded-postgres | raiz, devDependency | `^18.6.0-beta.19` |
| Postgres no Compose | `docker-compose.yml` | imagem `postgres:16-alpine` |
| Manrope | `@fontsource/manrope` `^5.2.8`, importada em `apps/web/src/index.css` | — |
| Ícones | `lucide-react` `^0.553.0`, usados em `apps/web/src/components/Shell.tsx` | — |

Não há Redux, Zustand, React Query, fila, cache externo nem ORM além do Prisma. O estado da tela fica em `useState` de cada página. A sessão da equipe fica no `AuthContext` de `apps/web/src/lib/auth.tsx`. Não há `localStorage` nem `sessionStorage` no frontend.

## Estrutura de diretórios

```
package.json              workspaces apps/* e packages/*, scripts de dev, build e banco
docker-compose.yml        Postgres 16 local na porta 5432
scripts/dev-db.mjs        Postgres embutido na porta 5433
README.md                 como subir em desenvolvimento; a publicação está em docs/PRODUCAO.md
brand/                    SVG oficiais e site.webmanifest
apps/web/                 SPA
apps/api/                 API Express e Prisma
packages/shared/          Zod, CPF/CNPJ, telefone, dinheiro, datas, rótulos
```

Frontend (`apps/web/src`):

- `main.tsx`, `App.tsx` — bootstrap e rotas.
- `lib/api.ts` — `fetch` com cookie e `ApiError`.
- `lib/auth.tsx` — sessão em memória.
- `components/Shell.tsx` — moldura autenticada.
- `components/ui.tsx` — cabeçalho, banner, campo, estado vazio, pílula de status.
- `components/BrandLockup.tsx` — marca.
- `components/SignaturePad.tsx` — canvas da assinatura.
- `components/NoticeDialog.tsx` — popup com botão OK.
- `pages/` — login, painel, clientes, motos, contratos, pacotes, configurações, equipe e assinatura pública.
- `index.css`, `tailwind.config.js`, `vite.config.ts`, `index.html`.

API (`apps/api/src`):

- `env.ts` — lê `apps/api/.env` e valida com Zod.
- `app.ts` — middlewares, rotas, estático de produção.
- `routes/` — HTTP. Uma rota por recurso.
- `services/contracts.ts` — máquina do contrato.
- `services/contractText.ts` — texto em português.
- `services/whatsapp.ts` — chamada à Meta.
- `services/store.ts` — perfil único da loja.
- `lib/auth.ts`, `lib/middleware.ts`, `lib/present.ts`, `lib/http.ts`, `lib/prisma.ts`.
- `prisma/schema.prisma` e as migrações em `prisma/migrations/`, inclusive papel `GERENTE`, pacotes de locação e faixa de diárias. Essas três migrações novas foram aplicadas com `prisma migrate deploy` no Postgres local `127.0.0.1:5433`. `prisma generate` falhou com `EPERM` ao trocar o engine do Windows, porque o arquivo estava em uso; os tipos do client foram atualizados mesmo assim.

Compartilhado (`packages/shared/src`): `documents.ts`, `phone.ts`, `money.ts`, `text.ts`, `labels.ts`, `schemas.ts`, reexportados por `index.ts`.

## Componentes e responsabilidades

O frontend não contém regra de transição de status. Ele envia o pedido e mostra o que a API devolve. A regra de reserva, emissão, assinatura, devolução e cancelamento está em `apps/api/src/services/contracts.ts`.

Validação de formato existe dos dois lados. As páginas importam os esquemas de `@eletrorent/shared` antes do `POST`. A API repete o mesmo esquema no middleware `validate` de `apps/api/src/lib/middleware.ts`. CPF, CNPJ, telefone e dias de locação não são reimplementados na API.

`present.ts` monta o JSON. O contrato interno inclui cliente, moto, hash, link, mensagens e, se houver assinatura, nome, CPF, PNG, data, hash e IP. O JSON público (`presentPublicContract`) não inclui IP, user-agent, observação interna nem histórico de WhatsApp. O user-agent fica só na tabela `Signature`.

O JSON público inclui `lesseeName` e `lesseeCpf`. A página de assinatura preenche o nome e usa o CPF apenas como placeholder.

## Fluxos principais

### Sessão

1. `AuthProvider` chama `GET /api/auth/me` ao abrir o app.
2. Sem cookie válido, `RequireAuth` em `App.tsx` manda para `/login`.
3. `POST /api/auth/login` procura o e-mail em minúsculas, compara a senha com bcrypt e, se o funcionário está ativo, grava o cookie.
4. E-mail inexistente e senha errada respondem o mesmo 401: "E-mail ou senha inválidos." Senha certa de funcionário inativo responde 403.
5. `POST /api/auth/logout` apaga o cookie mesmo sem sessão. O frontend zera o contexto e volta ao login pelo `Shell`.

### Locação

1. `ContractFormPage` carrega clientes, motos `AVAILABLE` e pacotes. Se cliente ou moto vier vazio, a tela mostra "Ainda falta cadastro" e não abre o formulário. Com cadastro, a tela começa em "Adicionar Item". O formulário abre em popup. O período começa em "Selecione". OK grava uma linha local. Da segunda linha em diante o cliente fica no cliente da primeira.
2. Dentro do popup, o pacote fica ao lado do período. A lista mostra só pacotes do tipo escolhido, do menor para o maior (horas ou faixa de diárias). O valor em reais só é preenchido depois que um pacote é escolhido. Na diária, com as duas datas e um pacote já escolhido, a faixa 1, 2 ou 3 ou mais escolhe o pacote correspondente e o valor de uma diária. O total da diária de cada linha é dias vezes esse valor. Nas horas, o pacote preenche o valor fechado e a hora final. A caução começa em `0,00`.
3. "Reservar e Enviar" chama `POST /api/contracts` com `motorcycleIds` e com período, pacote, valor, caução e observação da primeira linha. A transação só cria se todas ainda estiverem `AVAILABLE`. Todas passam a `RESERVED`. `Contract.motorcycleId` recebe a primeira e cada moto vira `ContractItem`. O contrato nasce `DRAFT`. Se o perfil da loja passa em `storeProfileSchema`, a mesma resposta emite o link e envia o WhatsApp. Sem esse perfil, a reserva permanece `DRAFT` e nenhuma mensagem é enviada. Se a emissão falha depois da reserva, a resposta continua `201`, com `issueError`, e o contrato fica em rascunho. O aviso abre esse único contrato.
4. O detalhe mostra prévia do texto só quando o perfil da loja passa em `storeProfileSchema`. A prévia não é gravada.
5. `POST /api/contracts/:id/issue` congela texto, hash, nome, CPF, token e validade. O status vai para `AWAITING_SIGNATURE`. Repetir a emissão nesse status, ou ainda em `DRAFT`, gera outro token e substitui o snapshot.
6. Toda emissão envia o link pelo WhatsApp. Não há checkbox. A entrega pode ser `SENT`, `FAILED` ou `NOT_CONFIGURED`. Sem credenciais, nada é marcado como enviado.
7. `POST /api/contracts/:id/whatsapp` reenvia o link atual. Não gira o token. Recusa se o status não for `AWAITING_SIGNATURE` ou se `tokenExpiresAt` já passou.
8. A página pública `GET /api/public/contracts/:token` devolve o snapshot. O formulário só aparece com status `AWAITING_SIGNATURE` e `expired=false`.
9. `POST /api/public/contracts/:token/sign` grava a assinatura, muda o contrato para `ACTIVE`, preenche `signedAt` e `activatedAt` com o mesmo instante e muda a moto para `RENTED`.
10. `POST /api/contracts/:id/complete` só aceita `ACTIVE`. Contrato `COMPLETED`, moto `AVAILABLE`.
11. `POST /api/contracts/:id/cancel` aceita `DRAFT`, `AWAITING_SIGNATURE` e `ACTIVE`, exige motivo de 3 a 300 caracteres, apaga `publicToken` e, se a moto estiver `RESERVED` ou `RENTED`, devolve para `AVAILABLE`.

Contrato `COMPLETED` ou `CANCELLED` não tem emissão, reenvio, devolução nem novo cancelamento.

Atraso: no detalhe, se o status é `ACTIVE` e a data local de hoje (`todayIso` no fuso do browser) é posterior a `expectedEndDate`, a tela avisa que nenhuma diária extra foi lançada. Na branch `ajustes_gerais_3`, o valor proporcional da hora adicional fica no painel e no popup de devolução, não nesse aviso. Desde o PR #15, a gravação do atraso interpreta a data e a hora do contrato em `America/Sao_Paulo`.

O detalhe e a página pública desenham o contrato em `ContractSheet`, com largura máxima de 600px. O nome exibido no cabeçalho é a constante `Eletrorent Locações`. O texto congelado na emissão é o de `contractSheetPlainText`, não mais o bloco antigo de sete cláusulas.

### Assinatura desenhada

`SignaturePad` desenha com pointer events num canvas de 160px de altura (`h-40`), traço `#172719`. No `pointerup`, se houve movimento, exporta `image/png` em data-URL e avisa o pai. Um toque sem movimento envia string vazia e `drawn=false`.

O campo não usa o componente `Field`, que renderiza um `<label>`. Ele é um `role="group"`. O canvas e o botão "Limpar assinatura" chamam `preventDefault` e `stopPropagation` no clique. Isso impede que o clique final do desenho acione outro controle.

Antes do Zod, `SignPage` recusa o envio se `drawn` for falso, com a frase "Desenhe a assinatura no campo." O esquema exige ainda nome, CPF válido, `accepted: true` e PNG entre 100 e 700.000 caracteres.

### Cadastros

Clientes e motos têm lista, formulário de criação e o mesmo formulário para edição. A exclusão chama `DELETE` e a API bloqueia quando existe qualquer contrato, em qualquer status. A lista de motos tem o botão Editar, que abre `/motos/:id`, e, somente para `ADMIN` e `GERENTE`, o botão Excluir com confirmação. `DELETE /api/motorcycles/:id` exige `ADMIN` ou `GERENTE` e retorna 409 se a moto estiver locada, reservada ou vinculada a qualquer contrato ou item de contrato, sugerindo marcá-la como Inativa pela edição. A exclusão bem-sucedida e seu `AuditLog` são gravados na mesma transação.

Código, placa e chassi da moto são gravados em maiúsculas. O cadastro da moto também grava `assetValueCents` (rótulo "Valor pago (R$)"), inteiro positivo até `10_000_000_00`. Motos já existentes recebem `0` pela migração `20261107192400_motorcycle_asset_value`. CPF e telefone de cliente são gravados só com dígitos. E-mail de cliente vazio vira `null`.

Equipe é exclusiva de `ADMIN` na rota e na página. Dá para criar e para alterar nome, papel, ativo e senha. Não há `DELETE`.

## Integrações e comunicação

Desenvolvimento: Vite na porta 5173 (`apps/web/vite.config.ts`) faz proxy de `/api` para `http://localhost:3333`. O browser fala só com a origem 5173, então o cookie da API vale para o painel.

Produção: se `apps/web/dist/index.html` existe, `app.ts` serve esse diretório e devolve `index.html` em `GET`/`HEAD` que não seja arquivo estático. Sem esse build, só a API sobe.

WhatsApp (`apps/api/src/services/whatsapp.ts`):

- URL: `https://graph.facebook.com/{WHATSAPP_API_VERSION}/{WHATSAPP_PHONE_NUMBER_ID}/messages`.
- `POST` JSON com `messaging_product: whatsapp`, `type: text`, `preview_url: true`.
- Timeout de 15 segundos. Telefone de destino passa por `toWhatsappNumber`: se já começa com `55` e tem 12 ou 13 dígitos, permanece; senão o prefixo `55` é acrescentado.
- Sem token ou phone number id, o retorno é `NOT_CONFIGURED`. A linha em `OutboundMessage` guarda o texto "Credenciais da WhatsApp Cloud API não configuradas. Nenhuma mensagem foi enviada."
- HTTP de erro usa `error.message` da Meta, ou o status HTTP. Falha de rede usa a mensagem da exceção. O campo `error` é cortado em 500 caracteres.
- HTTP de sucesso grava `SENT` e `providerId` com o id da mensagem, ou string vazia se a Meta não mandar id. Vazio vira `null`.
- O canal gravado é o default do schema: `whatsapp`.
- O corpo da mensagem está em `messageBody`: primeiro nome, nome fantasia, número `VL-xxxxx`, URL e validade.

`GET /api/settings` e `GET /api/dashboard` expõem só o booleano `whatsappConfigured`. Eles não testam a Meta.

Não há cliente HTTP de e-mail, pagamento ou certificado.

Formato de erro da API, em `middleware.ts`: `{ error: { code, message, fields? } }`. Validação Zod vira 422 `VALIDATION`. Conflito único do Prisma `P2002` vira 409 `CONFLICT`, com frase específica para CPF, e-mail, código, placa, chassi ou `contractId` ("Este contrato já foi assinado."). JSON inválido vira 400 `BAD_JSON`. O resto vira 500 `INTERNAL`, e o erro é escrito no console.

### Endpoints

Todos os caminhos abaixo existem nos arquivos de rota citados.

| Método e caminho | Autorização | Arquivo |
|---|---|---|
| `GET /api/health` | pública; executa `SELECT 1` e devolve `environment` | `apps/api/src/app.ts` |
| `POST /api/auth/login` | pública, 20 / 15 min | `apps/api/src/routes/auth.ts` |
| `POST /api/auth/logout` | pública | `apps/api/src/routes/auth.ts` |
| `GET /api/auth/me` | sessão | `apps/api/src/routes/auth.ts` |
| `GET /api/dashboard` | sessão | `apps/api/src/routes/dashboard.ts` |
| `GET/POST /api/customers`, `GET/PATCH/DELETE /api/customers/:id` | sessão | `apps/api/src/routes/customers.ts` |
| `GET/POST /api/motorcycles`, `GET/PATCH/DELETE /api/motorcycles/:id` | sessão; `DELETE` exige `ADMIN` ou `GERENTE` | `apps/api/src/routes/motorcycles.ts` |
| `GET/POST /api/contracts`, `GET /api/contracts/:id` | sessão | `apps/api/src/routes/contracts.ts` |
| `GET /api/address-proof/config` | sessão | `apps/api/src/routes/addressProof.ts` |
| `POST /api/contracts/:id/issue` | sessão | `apps/api/src/routes/contracts.ts` |
| `POST /api/contracts/:id/whatsapp` | sessão | `apps/api/src/routes/contracts.ts` |
| `POST /api/contracts/:id/cancel` | sessão | `apps/api/src/routes/contracts.ts` |
| `POST /api/contracts/:id/complete` | sessão | `apps/api/src/routes/contracts.ts` |
| `POST /api/contracts/:id/charges` | sessão | `apps/api/src/routes/contracts.ts` |
| `GET/PUT /api/settings` | sessão; `PUT` exige `ADMIN` | `apps/api/src/routes/settings.ts` |
| `GET/POST/PATCH/DELETE /api/employees` e `DELETE /api/employees/:id` | sessão; criar e excluir exigem `ADMIN` ou `GERENTE` | `apps/api/src/routes/employees.ts` |
| `GET/POST /api/packages`, `PATCH/DELETE /api/packages/:id` | sessão | `apps/api/src/routes/packages.ts` |
| `GET /api/public/contracts/:token` | pública, 60 / 15 min | `apps/api/src/routes/public.ts` |
| `POST /api/public/contracts/:token/sign` | pública, mesmo limite | `apps/api/src/routes/public.ts` |

`GET` de clientes aceita `q` (nome, ou CPF e telefone se houver dígito). `GET` de motos aceita `q` (código, marca, modelo, placa) e `status`. `GET` de contratos, na branch `ajustes_gerais_3`, aceita contrato, cliente, moto, data, valor e status, como descrito nos acréscimos. As listagens devolvem no máximo 100 linhas, com `total` e `shown`. O total de clientes, motos e contratos é a contagem geral, não a contagem do filtro.

Rotas de API desconhecidas respondem 404 `NOT_FOUND`.

### Telas

| Rota | Arquivo | Quem entra |
|---|---|---|
| `/login`, `/acesso-interno` | `apps/web/src/pages/LoginPage.tsx` | público; sessão pronta redireciona a `/painel` |
| `/` | `apps/web/src/site/SiteHomePage.tsx` | público |
| `/modelos` | `apps/web/src/site/SiteModelsPage.tsx` | público |
| `/pacotes` | `apps/web/src/site/SitePackagesPage.tsx` | público |
| `/suporte` | `apps/web/src/site/SiteSupportPage.tsx` | público |
| `/painel` | `DashboardPage.tsx` | sessão |
| `/clientes`, `/clientes/novo`, `/clientes/:id` | `CustomersPage.tsx`, `CustomerFormPage.tsx` | sessão |
| `/motos`, `/motos/novo`, `/motos/:id` | `MotorcyclesPage.tsx`, `MotorcycleFormPage.tsx` | sessão |
| `/contratos`, `/contratos/novo`, `/contratos/:id` | `ContractsPage.tsx`, `ContractFormPage.tsx`, `ContractDetailPage.tsx` | sessão |
| `/configuracoes` | `SettingsPage.tsx` | sessão; salvar só `ADMIN` |
| `/painel/pacotes` | `PackagesPage.tsx` | sessão |
| `/equipe` | `TeamPage.tsx` | sessão; o que cada papel vê está no parágrafo do menu |
| `/assinatura/:token` | `SignPage.tsx` | público |
| qualquer outro caminho autenticado | `App.tsx` | redireciona a `/painel` |

O painel descrito a seguir é o de antes da branch `ajustes_gerais_3`. Nessa branch, a faixa e a lista estão no acréscimo "ajustes gerais 3". Antes, o painel mostrava quatro cartões: motos disponíveis, contratos ativos, contratos aguardando assinatura e soma do valor previsto dos contratos ativos. A API também devolve contagens de rascunho, concluído e cancelado; a tela não faz um cartão para cada uma. O bloco de frota mostra total, reservadas, locadas, disponíveis, manutenção e inativas. O menu tem "Nova Locação" abaixo de Clientes e "Pacotes" abaixo de Nova Locação. A lista de contratos não tem o botão "Nova locação". No PR #3, a lista do painel era só de contratos ativos. Depois de salvar, um popup com OK aparece. Cliente novo e moto nova, depois do OK, voltam à lista. O OK da devolução abre `/contratos`. Novo usuário, alteração de usuário, pacote e dados da loja permanecem na mesma tela.

## Modelo de dados

Fonte: `apps/api/prisma/schema.prisma`. Migração: `apps/api/prisma/migrations/20261106012014_init/migration.sql`. Provider: `postgresql`. Ids: `cuid()`, exceto `StoreProfile.id`, fixo em `default`, e `Contract.number`, `autoincrement`.

```
Employee 1──* Contract        (createdBy)
Employee 1──* AuditLog
Customer 1──* Contract
Motorcycle 1──* Contract
Contract 1──0..1 Signature    (contractId único)
Contract 1──* OutboundMessage
StoreProfile                  registro único
```

`Employee`: nome, e-mail único, `passwordHash`, papel `ADMIN`, `GERENTE` ou `ATTENDANT` (default `ATTENDANT`), `active` default true. `ADMIN` vê toda a equipe e cria qualquer papel. `GERENTE` vê gerentes e atendentes, não vê administrador, e não cria administrador. `ATTENDANT` vê só o próprio cadastro e não cria acesso. Exclusão existe para administrador e gerente, não para o próprio usuário, não para o último administrador ativo e não para quem já abriu contrato.

`Customer`: nome, CPF único, telefone, e-mail opcional, CNH opcional, validade da CNH em `@db.Date`, endereço opcional, número, complemento, bairro e CEP opcionais. Índice em `name`. Os quatro últimos campos entram na migração `20261109220000_customer_address_parts`, aplicada nesta sessão só no Postgres local `127.0.0.1:5433`.

`Motorcycle`: código único, marca, modelo, ano, cor, placa única opcional, chassi único opcional, `dailyRateCents`, `assetValueCents` default 0, status default `AVAILABLE`, notas opcionais.

`RentalPackage`: nome, `kind` `HOURS` ou `DAILY`, `hours`, `dayBracket` opcional (1, 2 ou 3) e `priceCents`. Só pode haver um pacote de diária por faixa. O valor na tela de pacotes é digitado como moeda `R$`.

`Contract`: cliente, moto, autor, `startDate` e `expectedEndDate` em `@db.Date`, `billingMode` `DAILY` ou `HOURS`, pacote opcional, `packageName`, `startTime`, `endTime`, valor, caução default 0, notas, status default `DRAFT`, locatário congelado, `termsSnapshot`, `contentHash`, `publicToken` único, `tokenExpiresAt`, `signedAt`, `activatedAt`, `completedAt`, `cancelledAt`, `cancelReason`. Na diária, `createContract` grava a hora local do servidor nos dois horários. Nas horas, grava as horas enviadas pelo formulário. Índices em status, cliente, moto e pacote.

`Signature`: nome, CPF, PNG, IP opcional, user-agent opcional, hash e `signedAt`.

`OutboundMessage`: canal default `whatsapp`, destino, corpo, status `PENDING | SENT | FAILED | NOT_CONFIGURED`, `providerId`, `error`. O serviço de envio não grava `PENDING`.

`AuditLog`: funcionário opcional, `action`, `entity`, `entityId`, `metadata` JSON, `createdAt`. Não há rota de leitura.

`StoreProfile`: razão social, nome fantasia, CNPJ, endereço, cidade, telefone. `getStoreProfile` cria o registro com nome fantasia `ELETRORENT` se ele não existir.

Status de moto: `AVAILABLE`, `RESERVED`, `RENTED`, `MAINTENANCE`, `INACTIVE`. O esquema de escrita só aceita os três que a equipe escolhe: disponível, manutenção e inativa. Com a moto `RESERVED` ou `RENTED`, `PATCH` responde 409 `IN_USE` se o corpo trouxer `status`.

Status de contrato: `DRAFT`, `AWAITING_SIGNATURE`, `ACTIVE`, `COMPLETED`, `CANCELLED`.

Dinheiro é inteiro em centavos. `reaisToCents` em `packages/shared/src/money.ts` aceita `1.250,50` ou `1250.50` e devolve `null` se o texto não for um valor de até duas casas. Diária máxima no Zod: `100_000_00` centavos. Caução mínima 0 e o mesmo máximo. Na diária, o total de uma moto é `rentalDays * dailyRateCents`. Nas horas, o total de uma moto é o valor do pacote, sem multiplicar pelos dias. `contractRentalCents` multiplica esse total pela quantidade de motos. Contrato sem `ContractItem` conta como uma. A caução não entra nessa soma.

`rentalDays` (`packages/shared/src/text.ts`) exige `YYYY-MM-DD`, interpreta meia-noite UTC, rejeita devolução anterior e devolve no mínimo 1. O mesmo dia vale 1. A data final não soma diária extra. `parseDate` grava `T00:00:00.000Z`. `dateToIso` devolve os dez primeiros caracteres do ISO.

Número exibido: `VL-` + inteiro com cinco dígitos (`contractNumber`).

O texto em `contractText.ts` delega a `contractSheetPlainText`. O documento leva número, o nome fixo EletroRent Locações, locatário, CPF, endereço, período com nome do pacote e data com hora no início e no fim, os equipamentos, o total a pagar e três blocos: regras de uso, responsabilidades e foro. Com uma moto, a linha de equipamento é `1x` marca e modelo. Com mais de uma, há uma linha por moto. A frase de roubo, furto ou perda total soma `assetValueCents`. A seção de segurança recomenda o uso de capacete na scooter elétrica e mantém obrigatório respeitar o peso da moto. A observação interna e a CNH não entram nessa função. O formulário de locação continua avisando se o cliente está sem CNH; a emissão não exige CNH. Um link já emitido guarda o texto anterior até ser gerado de novo.

Hash: SHA-256 hex do texto UTF-8. Na assinatura o hash é recalculado e comparado ao valor gravado.

Token do link: `crypto.randomBytes(32)` em base64url. Validade: agora mais `TOKEN_TTL_HOURS`. URL: `APP_PUBLIC_URL` sem barra final + `/assinatura/` + token.

## Autenticação e segurança

`requireAuth` lê o cookie `eletrorent_session`, verifica o JWT com `JWT_SECRET` e recarrega o funcionário. Token ausente, inválido, sem `sub`, ou funcionário inexistente/inativo: 401. `requireAdmin`: 403 "Apenas um administrador pode fazer isso."

O JWT leva `sub` = id, e também papel, nome e e-mail. A autorização usa o papel vindo do banco nessa requisição, não o papel antigo do token. Expiração do token: `12h`. Cookie: `httpOnly`, `sameSite: lax`, `path: /`, `maxAge` de 12 horas, `secure` igual a `COOKIE_SECURE`.

Senha nova de funcionário e a do `create-admin` usam bcrypt com custo 12. O esquema exige no mínimo 8 caracteres, uma letra e um número, no máximo 72. O login só exige senha não vazia.

O último administrador ativo não pode ser desativado, rebaixado nem excluído (`LAST_ADMIN`).

Limites: login 20 por 15 minutos; rotas públicas 60 por 15 minutos. Nenhum dos dois passa um store; permanece o store em memória da biblioteca, por processo.

`app.ts`: Helmet com CSP desligada; CORS com origem `APP_PUBLIC_URL` e `credentials: true`; JSON até 2 MB; em `NODE_ENV=production`, `trust proxy` = 1. O IP gravado na assinatura é `req.ip`.

A página pública não pede sessão. Quem possui o token lê o contrato e, dentro das regras acima, assina. Cancelar zera o token.

Cabeçalhos de segurança adicionais e proteção de branch não estão definidos no código. Trocar `JWT_SECRET` faz `jwt.verify` rejeitar os tokens já emitidos. Em produção, `trust proxy` igual a 1 faz `req.ip` usar o primeiro salto de `X-Forwarded-For`. O código não valida se esse proxy é confiável.

## Execução e implantação

Scripts da raiz (`package.json`):

- `npm run dev` — API com `tsx watch src/index.ts` e Vite, via `concurrently`.
- `npm run build` — `tsc --noEmit` + Vite no web; esbuild na API.
- O bundle da API é CJS em `apps/api/dist/index.js`, alvo Node 20, com externos: Prisma Client, bcryptjs, jsonwebtoken, express, cors, helmet, cookie-parser, express-rate-limit, dotenv e zod.
- `npm start` — `node dist/index.js` da API.
- `npm run typecheck` — `tsc --noEmit` em shared, API e web.
- `npm run db:up` — `docker compose up -d`.
- `npm run db:local` — `node scripts/dev-db.mjs`.
- `npm run db:migrate` — `prisma migrate dev`.
- `npm run db:deploy` — `prisma migrate deploy`.
- `npm run create-admin -- --name --email --password` — cria `ADMIN` se o e-mail não existir.

`scripts/dev-db.mjs` usa o diretório `.data/postgres`, usuário e senha `eletrorent`, porta 5433, `persistent: true`, `initdbFlags` `--encoding=UTF8` e `--locale=C`. Inicializa só se não houver `PG_VERSION`. O processo fica aberto de propósito. `.data/` está no `.gitignore`.

Compose: banco `eletrorent`, usuário e senha `eletrorent`, porta `5432:5432`, volume `eletrorent_pg`. O comentário de `docker-compose.yml` pede troca de usuário e senha antes de qualquer uso fora da máquina.

Variáveis em `apps/api/.env.example`:

| Variável | Efeito no código |
|---|---|
| `NODE_ENV` | `development`, `test` ou `production`; default `development` |
| `APP_ENV` | `development` na máquina, com `schema=dev`; `production` no Railway, com `schema=work`. `local` fica para o Postgres desta máquina e `schema=public`. Sem valor, `NODE_ENV=production` vale `production` e o restante vale `local` |
| `PORT` | 1–65535; default 3333 |
| `DATABASE_URL` | obrigatória |
| `JWT_SECRET` | mínimo 16 caracteres |
| `APP_PUBLIC_URL` | URL; default `http://localhost:5173` |
| `COOKIE_SECURE` | `true` ou `false`; default `false` |
| `TOKEN_TTL_HOURS` | inteiro de 1 a 720; default 72 |
| `WHATSAPP_TOKEN` | vazio desliga o envio |
| `WHATSAPP_PHONE_NUMBER_ID` | vazio desliga o envio |
| `WHATSAPP_API_VERSION` | default `v21.0` |

`env.ts` carrega `apps/api/.env` a partir de `src` ou, no bundle, de `dist`. Valor inválido, ou banco de outro ambiente, encerra o processo antes de escutar a porta. O caminho do dia a dia está em `docs/ambientes.md`: a máquina usa o schema `dev` e a produção usa o schema `work`. Os segredos não entram neste documento.

O `README.md` aponta a produção para `docs/PRODUCAO.md` e o caminho entre os ambientes para `docs/ambientes.md`. Os comandos de publicação são `npm run build`, `npm run db:deploy`, `create-admin` e `npm start`. A imagem da assinatura fica na tabela `Signature`. Não há script de backup no repositório.

Marca: `brand/*.svg` e `brand/site.webmanifest`. O Vite usa `publicDir` apontando para `brand/`. `index.html` referencia `/favicon.svg`, `/app-icon.svg` e `/site.webmanifest`. Cores do Tailwind em `apps/web/tailwind.config.js`: `ink #101B24`, `limebrand #B1F36B`, `forest #172719`, `mist #C6D0D8`, `canvas #F3F6F8`. Impressão em `index.css` esconde `.no-print`, `header` e `aside`. `SignPage.tsx` não tem mais o botão Imprimir. Na página pública, se houver assinatura, o aviso "Contrato Assinado" fica acima do cartão e a frase "Assinado digitalmente em" fica abaixo do bloco "Assinatura registrada". No detalhe interno, essa frase continua no fim do `ContractSheet`.

## Testes e qualidade

Não há arquivos de teste, configuração de ESLint, Prettier, Vitest ou Jest, nem pasta `.github/` no repositório. A única verificação declarada nos scripts é `npm run typecheck`.

Não há seed do Prisma. O `README.md` diz que não há clientes, motos ou contratos de exemplo. O administrador só existe depois de `create-admin`.

## Riscos e limitações

Confirmados no código ou no `README.md`:

- Sem credencial, o WhatsApp não envia. Com credencial preenchida, o booleano fica verdadeiro mesmo sem um envio de prova.
- Não há ICP-Brasil, e-mail transacional, gateway de pagamento nem lançamento automático de diária excedente.
- O link é a credencial daquele contrato até expirar, ser substituído ou o contrato ser cancelado.
- Listas param em 100. Não há página seguinte.
- Auditoria não é consultável pela aplicação.
- Funcionário que abriu contrato não é excluído; o acesso pode ser desativado. Quem não abriu contrato pode ser excluído por administrador ou gerente, com as restrições do último administrador e do próprio usuário.
- Contrato criado não tem `PATCH`.
- Limites de taxa não sobrevivem a vários processos.
- CSP está desligada.
- Não há recuperação de senha.
- `embedded-postgres` está numa versão beta.
- A comparação de atraso no detalhe usa a data local do browser, enquanto as datas do contrato são gravadas como meia-noite UTC.

Nesta sessão de 2026-11-07, `npm run typecheck` passou depois da última alteração de código. O browser local conferiu popups, papéis da equipe, pacotes, ordem, rótulos e o valor só depois do pacote. Não foi conferido no browser o horário atual da diária nem a frase de roubo com o valor da moto. O conteúdo de `apps/api/.env`, deploy e proteção da branch `main` não foram investigados.

## Erros de validação nos formulários

Quando a validação no navegador ou na API aponta campos inválidos, o aviso do formulário informa os nomes desses campos, e a tela leva o foco ao primeiro deles. O componente compartilhado Field destaca o campo em vermelho, associa a mensagem de erro ao controle e remove o destaque quando o usuário edita o campo. O aviso também acompanha os campos que ainda precisam de correção.

## Telas de detalhe dos contratos

A rota /contratos/:id carrega o contrato em ContractDetailPage. Contratos com contractType MONTHLY abrem WorkContractDetail; os demais (passeio, por hora ou diária) abrem LeisureContractDetail, com a mesma apresentação anterior. Os dois compartilham as ações operacionais: assinatura, comprovante, devolução, despesas e cancelamento.

Na tela de trabalho, a folha do contrato não é exibida. Há dois downloads: "Baixar contrato de locação" (GET /api/contracts/:id/pdf) e "Baixar termo de vistoria" (GET /api/contracts/:id/inspection-pdf). O segundo gera separadamente o Anexo I, que antes fazia parte do mesmo PDF. Ambos exigem sessão e as mesmas condições do comprovante de endereço. A separação ocorre somente na geração dos PDFs: o texto congelado na emissão, seu hash e a folha exibida na página pública de assinatura continuam incluindo o Anexo I.

Entre o cartão de downloads e os campos, a tela de trabalho exibe os PDFs incorporados com PDF.js, carregado sob demanda. As abas "Contrato de locação" (padrão) e "Termo de vistoria" alternam os documentos. Cada PDF é buscado com a sessão do usuário somente quando aberto pela primeira vez e fica em memória até os dados do contrato mudarem ou a tela ser fechada.

Os campos do contrato de trabalho, em ordem, são: Data Assinatura (signature.signedAt ou signedAt, em America/Sao_Paulo), Data Início do Contrato (startDate), Data Término Contrato (expectedEndDate), Status (workContractStatusLabel), Plano, Valor previsto (totalCents), Adicional (soma de charges), Desconto (discountCents), Valor total (previsto + adicional − desconto, mínimo zero) e Caução (depositCents, separada do valor total).

## Vencimento dos contratos de locação mensal

O ciclo vem de `RentalPlan.billingCycle` (`WEEKLY` ou `MONTHLY`, padrão `WEEKLY`) e fica gravado em `Contract.planBillingCycle`. Nos planos semanais, o formulário não mostra o dia de vencimento preferencial e não envia `planDueDay`; a API grava `null`, mesmo que receba um valor.

A primeira cobrança semanal (primeira semana e caução) acontece na geração do contrato. As demais parcelas vencem 7, 14, 21 dias depois, e assim por diante, sempre no mesmo dia da semana. A contagem começa no dia seguinte à geração. A âncora é o dia de `Contract.createdAt` em `America/Sao_Paulo` (`dateIsoInTimeZone`), e não a data de início da locação nem a data de emissão do link. Como o link pode ser reemitido, o texto congelado, a prévia do rascunho, o PDF, a assinatura e o detalhe usam sempre o mesmo `createdAt`. Antes de salvar, a prévia do formulário usa o dia de hoje em `America/Sao_Paulo`. Contratos semanais anteriores que tenham `planDueDay` preenchido ignoram esse valor no texto. Nos planos de cobrança mensal, o campo continua opcional (1–31) e aparece no contrato quando informado. A coluna `Contract.planDueDay` permanece no banco. `ContractCharge` registra apenas cobranças adicionais por atraso e retirada; o sistema não gera parcelas semanais no banco.

## Contato da EletroRent no contrato

No contrato de locação mensal, a linha "Contato da EletroRent" é sempre `WhatsApp (11) 4863-5501.`, no texto emitido, no PDF, na assinatura e no detalhe. O número oficial fica em `ELETRORENT_WHATSAPP_DISPLAY` e `ELETRORENT_WHATSAPP_PHONE` (`packages/shared/src/phone.ts`), também usados pelo site. O telefone e o e-mail das Configurações não alteram essa linha.

## Anexos opcionais de CPF e RG

Na tela de detalhe do contrato de trabalho, a área "Documentos do cliente" reúne o comprovante de endereço e os anexos opcionais de CPF e RG. CPF e RG aceitam PDF, JPG ou PNG de até 5 MB e podem ser enviados, visualizados, baixados, substituídos e excluídos. Há um arquivo de cada tipo por contrato.

Os três tipos usam a tabela ContractDocument, diferenciados por kind (ADDRESS_PROOF, CPF ou RG), e os mesmos endpoints /api/contracts/:id/documents. CPF e RG não têm data de emissão (issuedAt fica nulo), não passam por validação de IA e não bloqueiam a criação, a emissão ou a geração dos PDFs. O envio e a exclusão registram em AuditLog as ações contract.document_uploaded e contract.document_deleted, com o tipo do documento. A revalidação e a liberação manual continuam exclusivas do comprovante de endereço.

## Validação do comprovante de endereço por IA

Na locação mensal, o comprovante de endereço é obrigatório: PDF, JPG ou PNG de até 5 MB. `ADDRESS_PROOF_AI_PROVIDER` aceita `off`, `openai` ou `gemini`. O padrão é `off`, também quando a variável não está definida.

- `off`: o comprovante é apenas anexado. A data de emissão é informada manualmente e precisa estar nos últimos 3 meses em relação ao início do contrato (`isAddressProofRecent`). O sistema não chama nenhuma IA, não grava análise e deixa o documento com o status inicial `PENDING`. A criação do contrato, a substituição do comprovante e a geração do PDF não dependem do status de validação, inclusive em contratos anteriores. A tela mostra somente a escolha do arquivo e a data de emissão. As ações de análise, revalidação e liberação manual respondem 409.
- Para ligar: defina `ADDRESS_PROOF_AI_PROVIDER=openai` e `OPENAI_API_KEY`, ou `ADDRESS_PROOF_AI_PROVIDER=gemini` e `GEMINI_API_KEY`, e reinicie a API. Nesse caso, o comprovante é lido por IA multimodal (imagem ou PDF) e o servidor aplica as regras abaixo.
- `GET /api/address-proof/config` (sessão) devolve `validationEnabled`, que informa ao front se a validação está ativa.

- Provedor: `ADDRESS_PROOF_AI_PROVIDER` (`off`, padrão, `openai` ou `gemini`). OpenAI usa a Responses API com `input_file` (PDF) ou `input_image`, e saída estruturada `json_schema`. Gemini usa `generateContent` com `inline_data` e `responseJsonSchema`. As chamadas usam `fetch` nativo, sem SDK, com timeout de 30 segundos.
- A IA só extrai: tipo, titular, endereço, CEP, emissão, vencimento, mês de referência e confiança. O servidor decide `APPROVED` ou `REJECTED` conferindo tipo aceito, nome do titular contra o cliente (`matchHolderName`, em `packages/shared/src/addressProof.ts`) e data nos últimos 3 meses antes do início (emissão, senão vencimento com até 31 dias depois do início, senão último dia do mês de referência). Falha, timeout ou falta de chave viram `UNAVAILABLE`.
- A leitura da IA fica em cache de memória por sha256 do arquivo, provedor e modelo, por 30 minutos. A pré-análise do formulário (`POST /api/address-proof/analyze`) e o salvamento usam esse cache, mas a decisão é sempre recalculada no servidor. Falhas não entram no cache.
- Com `openai` ou `gemini`, o contrato mensal só é criado, e o PDF formal só é gerado, com o comprovante `APPROVED` ou `OVERRIDDEN`. A liberação manual é só de `ADMIN`, com motivo de pelo menos 10 caracteres, e grava quem liberou, quando e o motivo, além de `AuditLog`.
- Com a validação ligada, contratos mensais anteriores à validação ou criados com `off` ficam `PENDING` ("Não validado") e precisam de revalidação ou liberação antes do PDF.

## PDF do popup Como alugar

No site público, o popup "Como alugar o plano <Nome>" (apps/web/src/site/WorkPlanRentalInfo.tsx) tem o botão "Baixar PDF" ao lado de "Fechar". O botão captura uma cópia expandida de todo o conteúdo, sem o X de fechamento e sem o rodapé, e gera um PDF A4 em imagem com o visual escuro do site. O download usa o nome como-alugar-<plano>.pdf. html-to-image 1.11.11 e jspdf 4.2.1 são carregados somente no clique (apps/web/src/lib/rentalPdf.ts). O conteúdo continua em outras páginas quando necessário, preferencialmente entre as etapas.
