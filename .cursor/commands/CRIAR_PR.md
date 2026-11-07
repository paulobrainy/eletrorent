# CRIAR_PR

Objetivo: criar um único PR contendo o código e a documentação durável da tarefa.

1. Confira se está em uma branch de tarefa, diferente da branch padrão. Verifique `git status`, remoto, branch padrão, diff e documentação. Não inclua arquivos alheios ou segredos.
2. Revise documentos duráveis para remover estados transitórios apresentados como atuais. Preserve registros históricos datados. Confirme que backlog, arquitetura, histórico, sprint e nota de release estão coerentes com o que foi realmente implementado.
3. Execute as verificações relevantes após as últimas alterações. Informe falhas e diferencie testes automatizados de validações manuais.
4. Consulte se já existe PR para a branch atual, evitando duplicidade. Se não existir, faça commit apenas do escopo da tarefa, envie a branch ao remoto e crie PR para a branch padrão real do repositório.
5. Se a ferramenta de criação de PR falhar por autenticação, não repita operações já concluídas. Preserve o commit/push e informe como retomar somente a criação do PR.
6. Apresente link do PR, commit e checks. O usuário revisa e realiza o merge.

Não faça merge nem atualize a documentação depois do PR nesta etapa.

## Formato da resposta

Seja objetivo, preferencialmente em até 4 linhas. Informe PR, validação essencial, bloqueios e próxima ação.
