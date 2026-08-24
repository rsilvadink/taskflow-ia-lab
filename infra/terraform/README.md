# Terraform

Este diretorio e a fonte da verdade para a infraestrutura do TaskFlow IA.

Nenhum recurso Azure deve ser criado manualmente fora do Terraform.

## Ambiente lab

A primeira configuracao fica em `environments/lab` e planeja:

- Resource Group;
- Azure Container Registry;
- User Assigned Managed Identity;
- Azure Container Apps Environment;
- Frontend Container App com imagem placeholder;
- Backend Container App com imagem placeholder;
- Redis Container App interno e efemero;
- Azure Database for PostgreSQL Flexible Server;
- Log Analytics Workspace.

Redis roda como Container App porque sera usado apenas como cache do laboratorio.
Ele nao possui persistencia, nao e exposto publicamente e deve ser considerado
efemero. PostgreSQL continua sendo Azure Database for PostgreSQL Flexible Server
e a fonte persistente da verdade.

Azure Storage Account e Azure Managed Grafana ficam adiados ate existir
necessidade real nas etapas futuras.

Log Analytics e a estrategia escolhida pelo TaskFlow IA para logs basicos do
ambiente Azure. A observabilidade completa com OpenTelemetry, Prometheus, Loki,
Tempo e Grafana pertence a Etapa 11.

## Deploy manual

A Etapa 7 usa Terraform como fonte da verdade tambem para as imagens e
configuracoes persistentes dos Container Apps.

O primeiro `terraform apply` pode usar imagens placeholder publicas. Depois que
o ACR existir, as imagens reais devem ser publicadas com tag de Git SHA e
registradas em `terraform.tfvars` local:

```hcl
frontend_image       = "<acr-login-server>/taskflow-frontend:<git-sha>"
backend_image        = "<acr-login-server>/taskflow-backend:<git-sha>"
backend_target_port  = 3000
container_min_replicas = 1
container_max_replicas = 1
```

Durante o bootstrap com imagens publicas, os Container Apps nao precisam de
configuracao de registry nem de identidade associada ao app. A User Assigned
Managed Identity e o role assignment `AcrPull` continuam provisionados como
infraestrutura preparada; a associacao da identidade aos Container Apps acontece
quando `frontend_image` e `backend_image` apontarem para imagens privadas no
ACR.

O frontend e servido por Nginx e recebe `VITE_API_BASE_URL` no build. O backend
roda Node.js compilado e recebe `DATABASE_URL`, `REDIS_URL` e `CORS_ORIGIN` por
configuracao do Container App.

`DATABASE_URL` deve usar `sslmode=require` e fica como secret do Container App.
Mesmo com variaveis `sensitive`, o `terraform.tfstate` local pode conter
segredos. Nunca versionar state, `terraform.tfvars`, connection strings ou
senhas.

Redis deve permanecer com ingress TCP interno. No Azure Container Apps
Environment do laboratorio, o backend usa o nome interno curto do Redis
Container App, exposto pelo output `redis_url`, por exemplo
`redis://ca-taskflow-ia-redis-lab:6379`. Valide resolucao/TCP a partir do
backend quando recriar o ambiente.

### PostgreSQL networking LAB-ONLY

Para manter o laboratorio simples, a Etapa 7 usa public access no PostgreSQL
Flexible Server com firewall `0.0.0.0 -> 0.0.0.0`.

Essa regra permite conexoes originadas de servicos Azure em geral, inclusive
fora da nossa subscription. Ela e uma decisao **LAB-ONLY** e nao uma
recomendacao de producao.

Controles compensatorios:

- TLS;
- autenticacao PostgreSQL;
- senha forte;
- nenhum secret no Git;
- infraestrutura temporaria;
- tag `destroy_after`;
- ambiente descartavel.

### PostgreSQL Availability Zone

O PostgreSQL Flexible Server declara uma Availability Zone explicita via
`postgres_zone`. No ambiente atual em Brazil South usamos `2`, que foi a zona
selecionada automaticamente pela Azure no provisioning inicial. Registrar esse
valor no Terraform evita drift recorrente como `zone = "2" -> null`, mantendo a
zona configuravel para futuras recriacoes do laboratorio.

Todos os recursos Azure criados futuramente deverao receber as tags:

```text
project=taskflow-ia
environment=lab
owner=treinamento
managed_by=terraform
auto_destroy=true
auto_deploy=true
destroy_after=<data do curso + 1 dia>
cost_center=training
```

Mantenha o ambiente `lab` descartavel e de custo controlado.

## Uso local

Crie um arquivo local de variaveis a partir do exemplo:

```bash
cd infra/terraform/environments/lab
cp terraform.tfvars.example terraform.tfvars
```

Edite `terraform.tfvars` com valores do laboratorio. Nunca versionar esse
arquivo.

Valide sem criar recursos:

```bash
terraform init
terraform validate
terraform plan
```

Nao execute `terraform apply` sem autorizacao explicita.

Durante a Etapa 7, pare apos `terraform plan` e solicite aprovacao humana
explicita antes de qualquer `terraform apply`.

O provider AzureRM esta configurado com
`resource_provider_registrations = "none"` para evitar registros automaticos de
Resource Providers durante `terraform plan`. Caso uma subscription ainda nao
tenha os providers necessarios registrados, registre-os fora desta etapa com
autorizacao explicita antes de aplicar a infraestrutura.
