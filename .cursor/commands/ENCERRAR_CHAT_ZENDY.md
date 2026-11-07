# ENCERRAR_CHAT_ZENDY

Objetivo: documentar o trabalho de modo que continue verdadeiro após o merge, NA MESMA branch antes de criar o PR. Basta invocar o comando; use apenas testes manuais realmente informados no chat.

1. Confira `git status --short --branch` e diff. Se estiver na `main`, pare antes de editar. Preserve alterações anteriores e não relacionadas.
2. Em `docs/arquitetura.md`, documente SOMENTE comportamento e arquitetura implementados, com arquivos fonte. Em `docs/backlog.md`, marque a tarefa como implementação concluída se critérios foram atendidos; deixe claro que o status se refere à IMPLEMENTAÇÃO, não ao PR. Em `docs/sprints.md`, registre entregáveis e pendências técnicas duráveis; nunca escreva no estado atual “branch aberta”, “falta merge” ou “PR pendente”.
3. Em `docs/historico-sessoes.md`, acrescente entrada DATADA com o que foi implementado, branch usada como referência histórica, testes efetivos, problemas e decisão seguinte. Evite frases que se apresentem como status atual permanente; se mencionar o estado Git do dia, identifique-o claramente como retrato daquela sessão.
4. Crie ou atualize a nota da alteração em `docs/releases/` NA BRANCH, com descrição, validações e riscos. Não diga “publicado”, “mesclado” ou “em produção” antes de confirmação. Não dependa do futuro número de PR.
5. Revise e corrija afirmações de estado atual deixadas por tarefas anteriores que estejam comprovadamente falsas pelo Git (por exemplo, “PR anterior ainda aberto” ou “log sujo”), somente se dentro do escopo documental desta branch; preserve histórico datado. Confira o diff e relate arquivos e testes. Não faça commit, push, PR ou merge.

## Formato da resposta ao usuário

Responda de forma curta, em até 4 linhas: resultado da etapa, validação essencial, bloqueio real (se houver) e próxima ação. Não liste todos os arquivos, caminhos, commits intermediários, branches auxiliares, comandos executados ou cada alteração. Mantenha os detalhes no Git e nos documentos; forneça o diff ou a lista completa apenas se o usuário pedir. O PR pode conter detalhes técnicos no corpo, sem despejá-los no chat.
