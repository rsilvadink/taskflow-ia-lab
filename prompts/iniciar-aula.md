# Iniciar a Aula

Use este prompt no inicio do laboratorio para preparar o ambiente com apoio de
IA.

```text
Estou iniciando o laboratorio TaskFlow IA do curso.

Quero que voce me ajude a preparar o ambiente local, entender o contexto do
projeto e validar que a aplicacao esta rodando antes de investigar qualquer
comportamento.

Repositorio dos alunos:

git@github.com:rsilvadink/taskflow-ia-lab.git

Regras de trabalho:

- Nao altere codigo sem me mostrar primeiro o que pretende fazer.
- Nao apague arquivos.
- Nao rode comandos destrutivos como `docker compose down -v` sem pedir
  confirmacao.
- Nao crie commits automaticamente.
- Nao procure material fora deste repositorio.
- Sempre explique o que esta verificando e por que.
- Se algum comando falhar, pare e me mostre o erro antes de tentar corrigir.

Passo 1 - Preparar o repositorio:

1. Verifique se Git, Node.js, npm, Docker e Docker Compose estao disponiveis.
2. Clone o repositorio, se ele ainda nao existir localmente:

   git clone git@github.com:rsilvadink/taskflow-ia-lab.git

3. Entre na pasta do projeto:

   cd taskflow-ia-lab

4. Leia os arquivos principais disponiveis no repositorio, comecando por:

   README.md
   prompts/README.md
   package.json
   docker-compose.yml

Passo 2 - Instalar dependencias:

1. Verifique a versao do Node.js e do npm.
2. Rode:

   npm install

3. Se houver erro de versao, me mostre a versao atual e a versao esperada antes
   de tentar corrigir.

Passo 3 - Subir a aplicacao local:

Use estas portas para evitar conflitos comuns:

FRONTEND_HOST_PORT=15173
BACKEND_HOST_PORT=13000
POSTGRES_HOST_PORT=15432
REDIS_HOST_PORT=16379

Rode:

FRONTEND_HOST_PORT=15173 BACKEND_HOST_PORT=13000 POSTGRES_HOST_PORT=15432 REDIS_HOST_PORT=16379 docker compose up --build

Se eu preferir rodar em background, use:

FRONTEND_HOST_PORT=15173 BACKEND_HOST_PORT=13000 POSTGRES_HOST_PORT=15432 REDIS_HOST_PORT=16379 docker compose up --build -d

Passo 4 - Validar a aplicacao:

1. Verifique se os containers estao saudaveis:

   FRONTEND_HOST_PORT=15173 BACKEND_HOST_PORT=13000 POSTGRES_HOST_PORT=15432 REDIS_HOST_PORT=16379 docker compose ps

2. Valide o backend:

   curl -sS http://127.0.0.1:13000/health

3. Valide a API de tarefas:

   curl -sS http://127.0.0.1:13000/api/tasks

4. Confirme o frontend:

   http://127.0.0.1:15173

Passo 5 - Validar comandos do projeto:

Rode:

npm run lint
npm run typecheck
npm run test
npm run build

Importante:

- O comando `npm run test` deve ser a validacao regular.
- Se existir algum comando sentinela ou didatico separado, nao rode como gate de
  validacao inicial sem entender o objetivo.

Passo 6 - Preparar massa de dados, se o instrutor pedir:

Se for necessario gerar mais tarefas para testar a aplicacao com volume maior,
use o prompt:

prompts/popular-banco.md

Antes de popular o banco, conte quantos registros ja existem e pergunte qual
volume final eu quero.

No final, entregue um resumo com:

- pasta local usada;
- versoes de Node.js, npm e Docker;
- containers rodando;
- endpoints validados;
- comandos executados;
- erros encontrados, se houver;
- proximos passos sugeridos.
```
