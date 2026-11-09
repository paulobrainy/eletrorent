# CRIAR_PR

## Objetivo
Preparar e criar um Pull Request para a tarefa atual.

## Procedimento
1. Confirme que está na branch da tarefa e identifique a branch padrão real do repositório.
2. Revise estado do Git, diff, arquivos incluídos e documentação.
3. Remova do escopo arquivos não relacionados e verifique se não há segredos ou dados sensíveis.
4. Execute as verificações relevantes e registre os resultados reais.
5. Verifique se já existe um PR para a branch, evitando duplicidade.
6. Se não existir, crie o commit com somente as alterações da tarefa, envie a branch ao remoto e abra o PR contra a branch padrão.
7. Confirme o resultado no provedor Git e apresente o endereço do PR.

## Restrições
- Não faça merge.
- Não declare PR criado sem confirmação do provedor.
- Se alguma etapa falhar, informe o que foi concluído e retome sem duplicar operações.

## Resposta
Informe link do PR, branch de origem, branch de destino, commit e validações.
