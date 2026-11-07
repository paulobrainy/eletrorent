# CRIAR_FEATURE

Objetivo: receber a tarefa uma única vez, criar uma branch e implementá-la.

1. Se `INICIAR_CHAT` não foi executado neste chat, leia a documentação e confira o Git antes de modificar qualquer arquivo.
2. Extraia objetivo e critérios de aceite da solicitação. Não peça repetição de informações já fornecidas; resolva escolhas rotineiras com base no código e nas convenções existentes.
3. Confira remoto e `git status --short --branch`; faça `git fetch` do remoto padrão quando disponível. Preserve alterações locais. Se não for possível trocar de branch com segurança, pare e explique. Nunca use `reset --hard`, `clean` ou descarte alterações do usuário.
4. Identifique a branch padrão real do repositório. Crie uma branch `feature/`, `fix/`, `refactor/` ou `docs/` a partir da branch padrão atualizada. Não desenvolva diretamente nela.
5. Registre a tarefa e critérios verificáveis em `docs/backlog.md`. Se `docs/sprints.md` existir, registre objetivo e entregáveis sem antecipar status de PR ou merge.
6. Implemente a tarefa completa. Siga a arquitetura e os padrões existentes; evite refatorações não solicitadas. Execute testes, verificações e scripts relevantes. Separe falhas preexistentes de falhas introduzidas.
7. Informe branch, resultado, validações, bloqueios e um roteiro curto de teste manual. Não faça commit, push, PR ou merge.

## Formato da resposta

Seja objetivo, preferencialmente em até 4 linhas. Mantenha detalhes técnicos nos arquivos e no Git; apresente a lista completa de arquivos ou o diff somente se solicitado.
