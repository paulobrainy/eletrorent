# CRIAR_FEATURE

## Objetivo
Planejar e implementar a tarefa solicitada em uma branch própria.

## Procedimento
1. Confirme que o contexto foi carregado. Se necessário, execute a leitura prevista em `INICIAR_CHAT`.
2. Entenda o objetivo e os critérios de aceite. Consulte o código antes de escolher a solução.
3. Verifique o estado do Git e preserve alterações locais.
4. Identifique a branch padrão real do repositório e atualize as referências remotas quando possível.
5. Crie uma branch apropriada a partir da branch padrão atualizada. Não desenvolva diretamente na branch padrão.
6. Registre a tarefa no backlog, se esse documento estiver sendo utilizado.
7. Implemente somente o escopo solicitado, respeitando arquitetura, padrões e instruções existentes.
8. Se a tarefa mudar tabela, coluna, índice, chave ou enum, crie a migração com `npm run db:migrate` no schema `dev`. O SQL leva só a estrutura. Não coloque `INSERT`, `UPDATE`, `DELETE`, `COPY` nem linha de cliente, moto, contrato ou outro dado de teste. Não aplique essa migração no schema `work` nesta etapa.
9. Execute testes e verificações relevantes. Registre resultados reais e diferencie falhas preexistentes de falhas introduzidas.

## Restrições
- Não descarte alterações do usuário.
- Não use comandos destrutivos do Git para forçar uma troca de branch.
- Não faça commit, push, PR ou merge nesta etapa.
- Não implemente melhorias fora do escopo sem autorização.

## Resposta
Informe branch criada, resumo da implementação, validações executadas, resultado e eventuais bloqueios.
