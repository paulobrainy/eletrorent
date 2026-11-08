# Notas de release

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

- **Resumo:** A tela de contrato e a página pública passam a mostrar o comprovante com o nome Veltroni Locações. O PR #1 depois levou esse layout para `main` (`34a6269`). A frase de perda total descrita abaixo foi alterada depois, só na branch `ajustes_gerais`.
- **Alterações:** Cartão do contrato, texto congelado correspondente, valor pago no cadastro da moto, item Nova Locação no menu, linha Disponíveis na frota e aviso de assinatura digital na página pública. O botão Imprimir saiu da página pública.
- **Impactos:** Link já emitido com o texto antigo precisa ser gerado de novo antes da assinatura. Motos existentes ficam com valor pago 0 até alguém preencher o campo. A frase de perda total do contrato continua `R$ 22.000,00`.
- **Validações:** `npm run typecheck` passou no encerramento. Migração aplicada no Postgres local. Página pública conferida no browser. Painel logado não conferido.
- **Riscos e observações:** `prisma generate` não concluiu a troca do engine porque o arquivo estava em uso. Nada foi commitado nem enviado ao remoto.
