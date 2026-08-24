# Configurar Pipeline Azure

Use este prompt para preparar uma IA de desenvolvimento para configurar o
pipeline de deploy do TaskFlow IA no GitHub Actions.

```text
Estou trabalhando no projeto TaskFlow IA.

Quero configurar o GitHub Actions para fazer deploy na Azure somente quando uma
tag `deploy/...` for publicada ou quando o workflow for executado manualmente
com `deploy=true`.

Antes de executar qualquer comando:

1. Leia README.md.
2. Leia .github/workflows/ci.yml.
3. Verifique o estado atual da Azure e do GitHub CLI.
4. Nao crie, altere ou apague recursos sem mostrar o plano e pedir confirmacao.

Objetivo:

- configurar autenticacao GitHub Actions -> Azure via OIDC;
- configurar secrets e variables no GitHub;
- validar que o workflow consegue:
  - rodar lint/typecheck/test/build;
  - construir imagens Docker;
  - publicar imagens no Azure Container Registry quando acionado por tag
    `deploy/...`;
  - atualizar Azure Container Apps;
  - executar smoke tests.

Secrets esperados no GitHub:

- AZURE_CLIENT_ID
- AZURE_TENANT_ID
- AZURE_SUBSCRIPTION_ID

Variables esperadas no GitHub:

- AZURE_DEPLOY_ENABLED=true
- AZURE_ACR_NAME
- AZURE_ACR_LOGIN_SERVER
- AZURE_RESOURCE_GROUP
- AZURE_BACKEND_CONTAINER_APP
- AZURE_FRONTEND_CONTAINER_APP
- AZURE_BACKEND_URL
- AZURE_FRONTEND_URL
- AZURE_RUN_MIGRATIONS=false

Permissoes Azure minimas esperadas para a identidade do GitHub Actions:

- AcrPush no Azure Container Registry;
- Container Apps Contributor no Resource Group do lab.

Observacoes:

- Nao usar credenciais persistentes de usuario no workflow.
- Preferir OIDC em vez de client secret.
- Nao versionar valores reais de secrets.
- Nao habilitar deploy em push comum de main.
- O deploy automatico deve ocorrer apenas com tags `deploy/...` ou
  workflow_dispatch manual com `deploy=true`.
- Se AZURE_RUN_MIGRATIONS for `true`, validar antes se `az containerapp exec`
  funciona de forma nao interativa no GitHub Actions. Caso contrario, deixar
  migrations como passo manual.

Comandos de validacao local esperados:

npm run lint
npm run typecheck
npm run test
npm run build

Comando para acionar deploy por tag:

git tag -a deploy/teste-01 -m "Deploy teste 01"
git push origin deploy/teste-01

No final, me diga:

- quais secrets foram configurados;
- quais variables foram configuradas;
- qual identidade Azure foi usada;
- quais permissoes foram concedidas;
- se algum comando falhou;
- como repetir o deploy por tag;
- como desabilitar deploy automatico.
```
