output "resource_group_name" {
  description = "Resource Group name."
  value       = azurerm_resource_group.lab.name
}

output "acr_login_server" {
  description = "Azure Container Registry login server."
  value       = azurerm_container_registry.lab.login_server
}

output "acr_name" {
  description = "Azure Container Registry name."
  value       = azurerm_container_registry.lab.name
}

output "container_apps_environment_name" {
  description = "Azure Container Apps Environment name."
  value       = azurerm_container_app_environment.lab.name
}

output "frontend_container_app_name" {
  description = "Frontend Container App name."
  value       = azurerm_container_app.frontend.name
}

output "backend_container_app_name" {
  description = "Backend Container App name."
  value       = azurerm_container_app.backend.name
}

output "redis_container_app_name" {
  description = "Redis Container App name."
  value       = azurerm_container_app.redis.name
}

output "frontend_url" {
  description = "Frontend Container App URL."
  value       = local.frontend_url
}

output "backend_url" {
  description = "Backend Container App URL."
  value       = local.backend_url
}

output "postgres_host" {
  description = "PostgreSQL Flexible Server host."
  value       = azurerm_postgresql_flexible_server.lab.fqdn
}

output "redis_host" {
  description = "Internal Redis host used by backend Container App in the same Container Apps Environment."
  value       = local.redis_host
}

output "redis_url" {
  description = "Internal Redis URL for backend configuration."
  value       = local.redis_url
}
