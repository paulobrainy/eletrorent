# ENCERRAR_CHAT

## Objetivo
Consolidar a documentação da tarefa implementada antes da criação do PR.

## Procedimento
1. Confira branch, `git status` e diff completo.
2. Confirme que está em uma branch de trabalho e preserve arquivos ou alterações não relacionados.
3. Atualize a documentação técnica somente quando o comportamento ou a arquitetura tiverem sido efetivamente alterados.
4. Atualize o backlog e o planejamento, se utilizados, refletindo o estado real dos critérios de aceite.
5. Registre uma entrada datada no histórico da sessão.
6. Crie ou atualize uma nota de release quando a alteração for relevante.
7. Revise as alterações documentais e confirme que não há afirmações sem evidência.
8. Confira se código, cálculo ou migração que já funcionam no dev ainda não estão prontos para a produção. Estrutura e cálculo precisam ir. Linhas cadastradas não entram. Se `schema.prisma` mudou, a migração nova precisa existir e ter só estrutura. Se faltar o arquivo, ou se ele tiver `INSERT`, `UPDATE`, `DELETE`, `COPY` ou linha de cadastro, registre isso como pendência. Não aplique nada no schema `work` nesta etapa.
9. Execute novamente as verificações necessárias se a documentação ou o código tiverem mudado.

## Restrições
- Não registre implementação como mergeada ou publicada sem confirmação.
- Não invente testes, resultados, decisões ou atividades.
- Não faça commit, push, PR ou merge.

## Resposta
Informe documentos atualizados, validações, pendências e próxima ação.
