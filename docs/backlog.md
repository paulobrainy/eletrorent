# Backlog

Leitura do código em 2026-11-07, commit `7005b66`. "Presente" significa que a rota e a tela existem. Não é um aceite executado nesta sessão.

Nada aqui foi classificado como pendente só por ausência de nome de pasta. Cada lacuna foi conferida nas rotas, nos serviços, no `README.md` ou no índice do Git.

## Em andamento

- **TASK-018** — Branch `ajustes_gerais`, no mesmo commit de `main` (`34a6269`), ainda não commitada. Popup com OK nas inclusões e alterações conferidas. Cliente novo e moto nova voltam à lista depois do OK. O OK da devolução abre `/contratos`. Equipe, pacote e configurações permanecem na mesma tela.
- **TASK-019** — Papel `GERENTE`. Administrador vê todos. Gerente vê gerentes e atendentes, não vê administrador. Atendente vê só a si e não vê o formulário de novo acesso. Conferido no browser e na API.
- **TASK-020** — Pacotes em `/pacotes`, abaixo de Nova Locação. Tipo horas ou diárias, faixa 1, 2 ou 3 ou mais, valor em `R$`. Na locação, o período começa vazio, o pacote fica depois do período e a lista vai do menor para o maior. O valor só entra depois do pacote. Na diária, as datas escolhem a faixa se o pacote já estiver escolhido.
- **TASK-021** — Contrato mostra pacote, início e fim com data e hora. Na diária, o código grava a hora local do servidor nos dois horários. Essa gravação não foi conferida num contrato criado depois da alteração.
- **TASK-022** — A frase de roubo usa `assetValueCents` da moto. `npm run typecheck` passou. O browser não foi aberto nessa frase.

TASK-014 a TASK-017 estão em `main` pelo merge do PR #1.

## Inventário presente

Estes fluxos têm endpoint e tela:

- Login, logout e sessão para `ADMIN`, `GERENTE` e `ATTENDANT`.
- Painel com contagens, valor das locações ativas e seis contratos recentes.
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
- **Listagens.** Busca e filtro existem. `take: 100` em clientes, motos e contratos, sem parâmetro de página.
- **Painel.** A API devolve contagem de rascunho, concluído e cancelado. `DashboardPage.tsx` não cria cartão para essas três.
- **Atraso de devolução.** O detalhe compara a data local do browser com `expectedEndDate` e avisa. Não calcula valor excedente. O texto novo do contrato fala em cobrança de hora/fração; o aviso da tela continua dizendo que nenhuma diária extra foi lançada.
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

Nenhuma foi priorizada. O repositório não traz ordem de entrega. Os débitos abaixo são observações, não um plano aprovado.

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
- **TASK-013** — `README.md` aponta para `docs/PRODUCAO.md`. Esse caminho não existe no disco nem em `git ls-files`. O arquivo não foi recriado nesta sessão.

## Concluídas

Nada desta branch foi commitado, mergeado ou publicado.

- **TASK-014** — Cartão do contrato na branch `ajustar_layout_tela_de_contrato`: cabeçalho Veltroni Locações, locatário, equipamentos, total, três seções, linhas sob os títulos e aviso de assinatura na página pública. Conferido no browser em um contrato público já existente. Não é aceite formal.
- **TASK-015** — Campo "Valor pago (R$)" no cadastro da moto, coluna `assetValueCents` e migração `20261107192400_motorcycle_asset_value`. Na branch `ajustes_gerais`, a frase de roubo usa esse valor. Isso ainda não foi commitado.
- **TASK-016** — Item "Nova Locação" no menu, abaixo de Clientes, para `/contratos/novo`. Botão "Nova locação" removido da lista de contratos.
- **TASK-017** — Linha "Disponíveis" na frota do painel, abaixo de Locadas. A contagem já existia na API. A tela logada não foi aberta nesta verificação.

## Investigação não feita

- Conteúdo de `apps/api/.env`. Não foi aberto.
- Qual banco esta máquina está executando agora.
- Se existe deploy, domínio ou backup em operação.
- Proteção da branch `main` no GitHub.
- Abertura logada do painel e do menu "Nova Locação".
