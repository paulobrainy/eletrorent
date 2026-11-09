# FINALIZAR_FEATURE

## Objetivo
Após confirmação do merge, atualizar a branch padrão e limpar a branch de trabalho com segurança.

## Procedimento
1. Confirme o estado do Git, branch atual, remoto e alterações locais.
2. Atualize as referências remotas e identifique a branch padrão real.
3. Localize o PR correspondente e confirme diretamente no provedor que seu estado é `MERGED`.
4. Confirme que o conteúdo foi integrado à branch padrão.
5. Verifique se a branch local não contém trabalho exclusivo e se não há alterações locais que seriam perdidas.
6. Troque para a branch padrão e atualize-a por fast-forward, quando seguro.
7. Exclua a branch local da tarefa somente após todas as verificações.
8. Verifique no remoto se a branch de trabalho ainda existe. Exclua-a somente se o merge estiver confirmado e o nome não corresponder à branch padrão.
9. Faça uma verificação final e informe o resultado.

## Restrições
- Nunca exclua a branch padrão.
- Nunca exclua `main`, `master` ou qualquer outra branch que tenha sido identificada como padrão.
- Não force exclusões nem descarte alterações.
- Se o merge, a integração ou a segurança da exclusão não puderem ser confirmados, pare sem excluir.

## Resposta
Informe PR confirmado, branch padrão atualizada e situação das branches local e remota.
