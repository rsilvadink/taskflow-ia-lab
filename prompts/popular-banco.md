# Popular o Banco Local

Use este prompt quando precisar preparar uma massa maior de tarefas no ambiente
local.

Substitua `<TOTAL_EM_MILHARES>` pelo volume desejado. Exemplos:

- `5` para aproximadamente 5.000 tarefas;
- `20` para aproximadamente 20.000 tarefas;
- `50` para aproximadamente 50.000 tarefas.

```text
Estou trabalhando no projeto TaskFlow IA.

Quero preparar o banco local com aproximadamente <TOTAL_EM_MILHARES> mil tarefas
para testar a aplicacao com uma massa maior de dados.

Antes de executar qualquer comando:

1. Leia o README.md e identifique como o ambiente Docker local sobe.
2. Verifique se os containers estao rodando.
3. Conte quantas tarefas existem atualmente no PostgreSQL.
4. Calcule quantas tarefas precisam ser adicionadas para chegar perto do total
   desejado.

Regras importantes:

- Nao altere codigo.
- Nao altere migrations.
- Nao adicione dependencias.
- Nao apague dados sem pedir confirmacao antes.
- Use o seed existente do backend, se ele estiver disponivel.
- Depois de popular o banco, valide a quantidade final de tarefas.
- Se a UI nao refletir a massa atual depois do seed, verifique se algum servico
  local precisa ser reiniciado.

Comandos uteis esperados, ajuste somente se o projeto indicar algo diferente:

docker compose ps

docker compose exec -T postgres psql -U taskflow -d taskflow -c "SELECT count(*) AS total FROM tasks;"

docker compose exec -T backend npm run seed:large -w @taskflow/backend -- <QUANTIDADE_A_ADICIONAR>

docker compose exec -T backend node -e "fetch('http://localhost:3000/api/tasks').then(async r => console.log((await r.json()).length)).catch(e => { console.error(e); process.exit(1); })"

No final, me diga:

- quantas tarefas havia antes;
- quantas foram adicionadas;
- quantas tarefas existem depois;
- quais comandos foram executados;
- se algum comando falhou.
```
