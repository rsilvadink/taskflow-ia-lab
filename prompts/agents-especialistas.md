# Prompt - Agentes Especialistas no TaskFlow IA

Use este prompt quando quiser conduzir uma analise do projeto com agentes
especialistas. Ele e seguro para uso pelos alunos: nao depende de planos,
solucoes ou material privado do instrutor.

```text
Quero analisar o projeto TaskFlow IA usando especialistas com escopo bem
definido.

Contexto:

- Este e um laboratorio didatico de uma aplicacao de tarefas.
- Stack principal:
  - frontend React + TypeScript + Vite;
  - backend Node.js + TypeScript + Express;
  - PostgreSQL;
  - Redis;
  - Docker Compose;
  - GitHub Actions.
- Nao assuma que pode alterar codigo.
- Comece em modo read-only.
- Nao procure material privado, hints, solutions ou planos internos.
- Nao exponha secrets se encontrar algum valor sensivel.
- Toda conclusao precisa citar evidencia em arquivo, comando, log ou
  comportamento observado.

Crie tres analises separadas:

1. DB Analyst Agent

Objetivo:

- revisar schema, migrations, queries, volume de dados, indices e possiveis
  gargalos.

Deve responder:

- quais tabelas/campos existem;
- quais queries parecem mais relevantes;
- onde pode haver risco de performance;
- que indice ou ajuste poderia ser considerado;
- como validar a hipotese;
- quais riscos existem na mudanca;
- o que nao foi verificado.

2. Backend Reviewer Agent

Objetivo:

- revisar API, controllers, services, repositories, cache, validacao, erros,
  logs e testes.

Deve responder:

- quais endpoints existem;
- qual caminho uma requisicao percorre;
- quais riscos de regressao aparecem;
- onde validacao ou erro podem ser frageis;
- onde cache pode afetar consistencia;
- quais testes cobrem ou deveriam cobrir o comportamento;
- o que nao foi verificado.

3. Frontend UX/Security Agent

Objetivo:

- revisar UI, estado de tela, formularios, feedback de usuario, acessibilidade,
  responsividade, chamadas HTTP e seguranca basica no frontend.

Deve responder:

- quais fluxos principais existem;
- onde o usuario pode ficar sem feedback;
- onde estado local pode ficar inconsistente;
- quais problemas de usabilidade ou acessibilidade aparecem;
- quais riscos existem nas chamadas para API;
- como validar manualmente no navegador;
- o que nao foi verificado.

Depois das tres analises, consolide tudo em uma resposta final com:

- findings ordenados por severidade;
- evidencias;
- sugestoes pequenas e incrementais;
- comandos de validacao;
- perguntas em aberto;
- uma recomendacao do proximo passo mais seguro.

Nao implemente nenhuma correcao ainda. Primeiro entregue somente a analise.
```
