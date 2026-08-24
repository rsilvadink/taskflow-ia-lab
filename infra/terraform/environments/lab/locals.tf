locals {
  name_prefix      = "${var.project_name}-${var.environment}"
  compact_prefix   = replace(local.name_prefix, "-", "")
  resource_suffix  = random_string.resource_suffix.result
  resource_group   = "rg-${local.name_prefix}"
  acr_name         = substr("acr${local.compact_prefix}${local.resource_suffix}", 0, 50)
  identity_name    = "id-${local.name_prefix}-apps"
  logs_name        = "log-${local.name_prefix}"
  cae_name         = "cae-${local.name_prefix}"
  frontend_ca_name = "ca-${var.project_name}-frontend-${var.environment}"
  backend_ca_name  = "ca-${var.project_name}-backend-${var.environment}"
  redis_ca_name    = "ca-${var.project_name}-redis-${var.environment}"
  postgres_name    = "psql-${local.name_prefix}-${local.resource_suffix}"
  frontend_image   = coalesce(var.frontend_image, var.placeholder_image)
  backend_image    = coalesce(var.backend_image, var.placeholder_image)
  frontend_url     = "https://${azurerm_container_app.frontend.ingress[0].fqdn}"
  backend_url      = "https://${azurerm_container_app.backend.ingress[0].fqdn}"
  redis_host       = azurerm_container_app.redis.name
  redis_url        = "redis://${local.redis_host}:6379"
  database_url     = "postgresql://${urlencode(var.postgres_admin_username)}:${urlencode(var.postgres_admin_password)}@${azurerm_postgresql_flexible_server.lab.fqdn}:5432/taskflow?sslmode=require"

  common_tags = {
    project       = var.project_name
    environment   = var.environment
    owner         = var.owner
    managed_by    = "terraform"
    auto_destroy  = "true"
    auto_deploy   = "true"
    destroy_after = var.destroy_after
    cost_center   = var.cost_center
  }
}
