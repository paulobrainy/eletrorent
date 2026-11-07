# CRIAR_FEATURE_ZENDY

Objetivo: receber a descrição da tarefa UMA VEZ, criar branch e executá-la. Se `INICIAR_CHAT_ZENDY` não foi executado neste chat, leia os documentos e confira o Git antes de qualquer modificação.

1. Extraia objetivo e critérios de aceite da mensagem. Não peça repetição; resolva escolhas rotineiras pelo código.
2. Confira remoto e `git status --short --branch`, faça `git fetch origin` e preserve alterações locais. Se a troca segura de branch for impedida, pare e explique sem reset, clean ou descarte. Crie branch `fix/`, `feature/`, `refactor/` ou `docs/` a partir de `origin/main` atualizado. Não desenvolva na `main`.
3. Registre ID e critérios verificáveis em `docs/backlog.md`. Se `docs/sprints.md` existir, registre o objetivo e as tarefas sem atribuir status futuros de PR/merge. Diferencie conclusão da IMPLEMENTAÇÃO do estado de integração no GitHub.
4. Implemente a tarefa completa e verifique comportamento, testes relevantes e scripts apropriados. Preserve arquivos alheios à tarefa; reporte falhas já existentes e falhas novas separadamente. Não afirme testes manuais não informados pelo usuário.
5. Informe branch, alterações, verificações e roteiro curto de teste manual. Não faça commit, push, PR ou merge.

## Formato da resposta ao usuário

Responda de forma curta, em até 4 linhas: resultado da etapa, validação essencial, bloqueio real (se houver) e próxima ação. Não liste todos os arquivos, caminhos, commits intermediários, branches auxiliares, comandos executados ou cada alteração. Mantenha os detalhes no Git e nos documentos; forneça o diff ou a lista completa apenas se o usuário pedir. O PR pode conter detalhes técnicos no corpo, sem despejá-los no chat.
