# FINALIZAR_FEATURE

Objetivo: depois que o usuário confirmar que o PR foi mesclado, atualizar a branch padrão e excluir com segurança as branches da tarefa.

1. Execute `git status --short --branch` e atualize as referências remotas (`git fetch --prune`). Guarde o nome exato da branch atual. Confira remoto, branch padrão real e alterações locais.
2. Nunca exclua a branch padrão, `main`, `master` ou qualquer branch identificada como padrão. Se estiver na branch padrão ou em HEAD detached, não exclua nada; solicite que a branch da tarefa seja selecionada.
3. Localize o PR da branch atual no mesmo repositório. Exija correspondência única, base na branch padrão e estado `MERGED` confirmado no provedor Git. Se não conseguir confirmar, pare sem excluir.
4. Confirme que o commit integrado está na branch padrão remota e que a branch local não contém trabalho exclusivo posterior. Se houver divergência, commits adicionais ou alterações locais que possam ser sobrescritas, pare. Nunca use reset/clean nem descarte alterações.
5. Troque para a branch padrão e atualize somente por fast-forward quando for seguro. Verifique que a branch local está sincronizada com a remota.
6. Exclua a branch local da tarefa somente após confirmar que ela foi integrada e que seu nome não é a branch padrão. Verifique a exclusão.
7. Consulte diretamente o remoto para confirmar se a branch da tarefa ainda existe. Se existir, confirme novamente que o PR correspondente está mesclado e que a branch não é a padrão; então tente excluí-la. Se o servidor negar, informe o erro literal e não declare sucesso.
8. Consulte novamente o remoto e execute `git fetch --prune`. Informe PR, branch padrão atualizada, estado da branch local e remota e eventuais bloqueios.

Não crie documentação, commits, push de alterações, PR ou merge nesta etapa.

## Formato da resposta

Seja objetivo, preferencialmente em até 4 linhas. Informe o resultado da limpeza, validação, bloqueios e próxima ação.
