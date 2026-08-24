# TaskFlow IA - Lab

TaskFlow IA e uma aplicacao didatica para investigar regressions em uma stack
web com React, Node.js, PostgreSQL, Redis, Docker e Terraform.

Este repositorio de laboratorio contem o codigo da aplicacao e os testes
disponiveis para investigacao. O objetivo e usar ferramentas de engenharia e IA
para observar sintomas, formular hipoteses, ler codigo, consultar logs, rodar
testes e propor correcoes.

## Requisitos

- Node.js 24
- npm 11
- Docker
- Docker Compose

## Setup local

Instale dependencias:

```bash
npm install
```

Suba o ambiente local:

```bash
FRONTEND_HOST_PORT=15173 \
BACKEND_HOST_PORT=13000 \
POSTGRES_HOST_PORT=15432 \
REDIS_HOST_PORT=16379 \
docker compose up --build
```

Endpoints:

- Frontend: http://127.0.0.1:15173
- Backend: http://127.0.0.1:13000
- Health: http://127.0.0.1:13000/health
- Tasks API: http://127.0.0.1:13000/api/tasks

## Comandos úteis

```bash
npm run typecheck --workspaces --if-present
npm run lint
npm run test -w @taskflow/frontend
npm run test -w @taskflow/backend
```

Alguns testes podem falhar durante o laboratorio. Trate falhas como sinais de
investigacao: leia o nome do teste, reproduza o comportamento e localize a
causa raiz antes de alterar codigo.

## Dados locais

Para gerar volume de dados no PostgreSQL local:

```bash
docker compose exec backend npm run seed:large -w @taskflow/backend -- 20000
```

Para limpar dados locais:

```bash
docker compose down -v
```

## Logs

Backend:

```bash
docker compose logs --tail=120 backend
```

PostgreSQL:

```bash
docker compose logs --tail=120 postgres
```

## Investigacao

Fluxo recomendado:

1. Reproduza o sintoma.
2. Consulte Network/console/logs.
3. Rode testes relacionados.
4. Leia o caminho controller -> service -> repository.
5. Formule uma hipotese pequena.
6. Corrija o menor trecho possivel.
7. Rode novamente as validacoes.
