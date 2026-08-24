resource "random_string" "resource_suffix" {
  length  = 6
  lower   = true
  numeric = true
  special = false
  upper   = false
}

resource "azurerm_resource_group" "lab" {
  name     = local.resource_group
  location = var.location
  tags     = local.common_tags
}

resource "azurerm_container_registry" "lab" {
  name                = local.acr_name
  resource_group_name = azurerm_resource_group.lab.name
  location            = azurerm_resource_group.lab.location
  sku                 = "Basic"
  admin_enabled       = false
  tags                = local.common_tags
}

resource "azurerm_user_assigned_identity" "apps" {
  name                = local.identity_name
  resource_group_name = azurerm_resource_group.lab.name
  location            = azurerm_resource_group.lab.location
  tags                = local.common_tags
}

resource "azurerm_role_assignment" "apps_acr_pull" {
  scope                = azurerm_container_registry.lab.id
  role_definition_name = "AcrPull"
  principal_id         = azurerm_user_assigned_identity.apps.principal_id
}

resource "azurerm_log_analytics_workspace" "lab" {
  name                = local.logs_name
  resource_group_name = azurerm_resource_group.lab.name
  location            = azurerm_resource_group.lab.location
  sku                 = "PerGB2018"
  retention_in_days   = 30
  tags                = local.common_tags
}

resource "azurerm_container_app_environment" "lab" {
  name                       = local.cae_name
  resource_group_name        = azurerm_resource_group.lab.name
  location                   = azurerm_resource_group.lab.location
  log_analytics_workspace_id = azurerm_log_analytics_workspace.lab.id
  tags                       = local.common_tags

  workload_profile {
    name                  = "Consumption"
    workload_profile_type = "Consumption"
    minimum_count         = 0
    maximum_count         = 0
  }
}

resource "azurerm_container_app" "frontend" {
  name                         = local.frontend_ca_name
  container_app_environment_id = azurerm_container_app_environment.lab.id
  resource_group_name          = azurerm_resource_group.lab.name
  revision_mode                = "Single"
  workload_profile_name        = "Consumption"
  tags                         = local.common_tags

  dynamic "identity" {
    for_each = var.frontend_image == null ? [] : [1]

    content {
      type         = "UserAssigned"
      identity_ids = [azurerm_user_assigned_identity.apps.id]
    }
  }

  dynamic "registry" {
    for_each = var.frontend_image == null ? [] : [1]

    content {
      server   = azurerm_container_registry.lab.login_server
      identity = azurerm_user_assigned_identity.apps.id
    }
  }

  ingress {
    external_enabled = true
    target_port      = var.frontend_target_port

    traffic_weight {
      latest_revision = true
      percentage      = 100
    }
  }

  template {
    min_replicas = var.container_min_replicas
    max_replicas = var.container_max_replicas

    container {
      name   = "frontend"
      image  = local.frontend_image
      cpu    = var.container_cpu
      memory = var.container_memory
    }
  }
}

resource "azurerm_container_app" "backend" {
  name                         = local.backend_ca_name
  container_app_environment_id = azurerm_container_app_environment.lab.id
  resource_group_name          = azurerm_resource_group.lab.name
  revision_mode                = "Single"
  workload_profile_name        = "Consumption"
  tags                         = local.common_tags

  dynamic "identity" {
    for_each = var.backend_image == null ? [] : [1]

    content {
      type         = "UserAssigned"
      identity_ids = [azurerm_user_assigned_identity.apps.id]
    }
  }

  dynamic "registry" {
    for_each = var.backend_image == null ? [] : [1]

    content {
      server   = azurerm_container_registry.lab.login_server
      identity = azurerm_user_assigned_identity.apps.id
    }
  }

  secret {
    name  = "database-url"
    value = local.database_url
  }

  ingress {
    external_enabled = true
    target_port      = var.backend_target_port

    traffic_weight {
      latest_revision = true
      percentage      = 100
    }
  }

  template {
    min_replicas = var.container_min_replicas
    max_replicas = var.container_max_replicas

    container {
      name   = "backend"
      image  = local.backend_image
      cpu    = var.container_cpu
      memory = var.container_memory

      env {
        name  = "NODE_ENV"
        value = "production"
      }

      env {
        name  = "BACKEND_PORT"
        value = tostring(var.backend_port)
      }

      env {
        name        = "DATABASE_URL"
        secret_name = "database-url"
      }

      env {
        name  = "REDIS_URL"
        value = local.redis_url
      }

      env {
        name  = "CORS_ORIGIN"
        value = local.frontend_url
      }
    }
  }
}

resource "azurerm_container_app" "redis" {
  name                         = local.redis_ca_name
  container_app_environment_id = azurerm_container_app_environment.lab.id
  resource_group_name          = azurerm_resource_group.lab.name
  revision_mode                = "Single"
  workload_profile_name        = "Consumption"
  tags                         = local.common_tags

  ingress {
    external_enabled = false
    exposed_port     = 6379
    target_port      = 6379
    transport        = "tcp"

    traffic_weight {
      latest_revision = true
      percentage      = 100
    }
  }

  template {
    min_replicas = 1
    max_replicas = 1

    container {
      name   = "redis"
      image  = var.redis_image
      cpu    = var.redis_cpu
      memory = var.redis_memory
    }
  }
}

resource "azurerm_postgresql_flexible_server" "lab" {
  name                          = local.postgres_name
  resource_group_name           = azurerm_resource_group.lab.name
  location                      = azurerm_resource_group.lab.location
  version                       = var.postgres_version
  public_network_access_enabled = true
  administrator_login           = var.postgres_admin_username
  administrator_password        = var.postgres_admin_password
  sku_name                      = var.postgres_sku_name
  storage_mb                    = var.postgres_storage_mb
  zone                          = var.postgres_zone
  backup_retention_days         = 7
  geo_redundant_backup_enabled  = false
  auto_grow_enabled             = false
  tags                          = local.common_tags
}

resource "azurerm_postgresql_flexible_server_database" "taskflow" {
  name      = "taskflow"
  server_id = azurerm_postgresql_flexible_server.lab.id
  charset   = "UTF8"
  collation = "en_US.utf8"
}

resource "azurerm_postgresql_flexible_server_firewall_rule" "allow_azure_services" {
  name             = "AllowAzureServices"
  server_id        = azurerm_postgresql_flexible_server.lab.id
  start_ip_address = "0.0.0.0"
  end_ip_address   = "0.0.0.0"
}
