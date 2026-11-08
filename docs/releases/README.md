# Notas de release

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
