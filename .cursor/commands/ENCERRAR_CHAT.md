# ENCERRAR_CHAT

Objetivo: documentar o trabalho concluído na branch da tarefa, antes da criação do PR.

1. Confira `git status --short --branch` e o diff. Se estiver na branch padrão, pare antes de editar. Preserve alterações anteriores e arquivos não relacionados.
2. Atualize `docs/arquitetura.md` somente com comportamento e arquitetura efetivamente implementados, citando os arquivos-fonte relevantes.
3. Atualize `docs/backlog.md`: marque a implementação como concluída apenas quando os critérios de aceite estiverem atendidos. Deixe claro que conclusão da implementação não significa PR aprovado ou merge realizado.
4. Atualize `docs/sprints.md` com objetivo, entregáveis e pendências técnicas duráveis. Não registre como estado permanente frases transitórias como “branch aberta”, “falta merge” ou “PR pendente”.
5. Acrescente uma entrada datada em `docs/historico-sessoes.md`, incluindo resumo, branch como referência histórica, validações realmente executadas, problemas encontrados e próximos passos.
6. Crie ou atualize uma nota em `docs/releases/` com descrição, impactos, validações e riscos. Não afirme publicação, merge ou entrada em produção sem confirmação.
7. Revise o diff documental e de código. Não invente testes manuais: registre somente os que o usuário confirmou ou que foram efetivamente executados.

Não faça commit, push, PR ou merge.

## Formato da resposta

Seja objetivo, preferencialmente em até 4 linhas: documentação atualizada, validações, bloqueios e próxima ação. Mantenha detalhes nos documentos e no Git.
