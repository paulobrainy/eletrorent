# CRIAR_PR

## Objetivo
Preparar e criar um Pull Request para a tarefa atual.

## Procedimento
1. Confirme que está na branch da tarefa e identifique a branch padrão real do repositório.
2. Revise estado do Git, diff, arquivos incluídos e documentação.
3. Remova do escopo arquivos não relacionados e verifique se não há segredos ou dados sensíveis.
4. Execute as verificações relevantes e registre os resultados reais.
5. Verifique se já existe um PR para a branch, evitando duplicidade.
6. Se `apps/api/prisma/schema.prisma` mudou, o commit precisa incluir a migração nova em `apps/api/prisma/migrations/`. Sem esse arquivo, não abra o PR. O SQL só pode ter estrutura: tabela, coluna, índice, chave e enum. Se houver `INSERT`, `UPDATE`, `DELETE`, `COPY` ou linha de teste, pare e tire isso do arquivo. Não copie cadastro do schema `dev`.
7. Se não existir PR, crie o commit com somente as alterações da tarefa, envie a branch ao remoto e abra o PR contra a branch padrão.
8. Tudo o que existe no dev precisa ir para a produção, menos as linhas cadastradas. Entram código, cálculo, migração, tabela, coluna, índice, chave e enum. Não entram linhas de cliente, moto, contrato, pacote, equipe, cobrança, mensagem, auditoria nem qualquer outro cadastro. Antes de encerrar, aplique no schema `work` toda migração de `apps/api/prisma/migrations/` que ainda não esteja lá, mesmo quando o commit atual não trouxer arquivo novo. Use a `DATABASE_URL` atual trocando apenas `schema=dev` por `schema=work`, em variável do processo, sem gravar no `.env` e sem imprimir a URL. Rode `npm run db:deploy` com `APP_ENV=production`, `NODE_ENV=production` e `CONFIRM_PRODUCTION=sim`. Confira que não ficou migração pendente. Não rode insert, seed nem cópia de linhas. Se não houver migração pendente, registre isso e não altere o banco.
9. Confirme o resultado no provedor Git e apresente o endereço do PR.

## Restrições
- Não faça merge.
- Não declare PR criado sem confirmação do provedor.
- Se alguma etapa falhar, informe o que foi concluído e retome sem duplicar operações.

## Resposta
Informe link do PR, branch de origem, branch de destino, commit, validações e o resultado da estrutura no schema `work`: aplicada sem linhas de teste, ou já em dia.
