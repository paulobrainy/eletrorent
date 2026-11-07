# CRIAR_PR_ZENDY

Objetivo: criar UM PR contendo código e documentação durável. Basta invocar este comando após `ENCERRAR_CHAT_ZENDY`.

1. Confira branch diferente da `main`, `git status`, `origin/main` e diff. Confirme arquitetura, histórico, backlog e nota na mesma branch. Revise a documentação para retirar frases de status transitório apresentadas como estado atual: “branch aberta”, “falta merge”, “PR pendente”, “working tree sujo”, “já mesclado”, “publicado”. A descrição do PR, e não os arquivos duráveis, pode dizer que está aguardando revisão/merge. Não inclua arquivos não relacionados ou segredos.
2. Execute verificações relevantes após alterações; relate falhas e distinga testes automatizados e manuais informados pelo usuário.
3. Consulte PR existente da branch para evitar duplicação. Se não existir, faça commit apenas do escopo, push e PR para `main`. Se `gh` falhar por login, preserve commit/push e, após autenticação, retome SOMENTE criação do PR.
4. Mostre link, commit e checks e indique que o usuário revisa e faz o merge no GitHub. Não faça merge nem gere documentação posterior.

## Formato da resposta ao usuário

Responda de forma curta, em até 4 linhas: resultado da etapa, validação essencial, bloqueio real (se houver) e próxima ação. Não liste todos os arquivos, caminhos, commits intermediários, branches auxiliares, comandos executados ou cada alteração. Mantenha os detalhes no Git e nos documentos; forneça o diff ou a lista completa apenas se o usuário pedir. O PR pode conter detalhes técnicos no corpo, sem despejá-los no chat.
