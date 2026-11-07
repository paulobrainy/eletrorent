# Notas de release

## 2026-11-07 — Cartão do contrato

- **Resumo:** A tela de contrato e a página pública passam a mostrar o comprovante com o nome Veltroni Locações. A alteração está só na branch `ajustar_layout_tela_de_contrato` e não foi publicada.
- **Alterações:** Cartão do contrato, texto congelado correspondente, valor pago no cadastro da moto, item Nova Locação no menu, linha Disponíveis na frota e aviso de assinatura digital na página pública. O botão Imprimir saiu da página pública.
- **Impactos:** Link já emitido com o texto antigo precisa ser gerado de novo antes da assinatura. Motos existentes ficam com valor pago 0 até alguém preencher o campo. A frase de perda total do contrato continua `R$ 22.000,00`.
- **Validações:** `npm run typecheck` passou no encerramento. Migração aplicada no Postgres local. Página pública conferida no browser. Painel logado não conferido.
- **Riscos e observações:** `prisma generate` não concluiu a troca do engine porque o arquivo estava em uso. Nada foi commitado nem enviado ao remoto.
