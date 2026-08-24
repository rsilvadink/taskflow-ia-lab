variable "project_name" {
  description = "Project name used in resource names and tags."
  type        = string
  default     = "taskflow-ia"
}

variable "environment" {
  description = "Environment name."
  type        = string
  default     = "lab"
}

variable "location" {
  description = "Azure region for lab resources. Validate service availability before applying."
  type        = string
  default     = "eastus"
}

variable "owner" {
  description = "Owner tag value."
  type        = string
  default     = "treinamento"
}

variable "cost_center" {
  description = "Cost center tag value."
  type        = string
  default     = "training"
}

variable "destroy_after" {
  description = "Date when the lab environment should be destroyed. Use YYYY-MM-DD."
  type        = string

  validation {
    condition     = can(regex("^\\d{4}-\\d{2}-\\d{2}$", var.destroy_after))
    error_message = "destroy_after must use YYYY-MM-DD."
  }
}

variable "placeholder_image" {
  description = "Public bootstrap image used before the application images are deployed."
  type        = string
  default     = "mcr.microsoft.com/azuredocs/containerapps-helloworld:latest"
}

variable "frontend_image" {
  description = "Frontend image to deploy. Keep null for the public placeholder before the first application image is pushed."
  type        = string
  default     = null
}

variable "backend_image" {
  description = "Backend image to deploy. Keep null for the public placeholder before the first application image is pushed."
  type        = string
  default     = null
}

variable "frontend_target_port" {
  description = "Frontend Container App target port. Use 80 for both placeholder and Nginx runtime."
  type        = number
  default     = 80
}

variable "backend_target_port" {
  description = "Backend Container App target port. Keep 80 for placeholder and set 3000 when deploying the backend image."
  type        = number
  default     = 80
}

variable "backend_port" {
  description = "Port used by the backend application process."
  type        = number
  default     = 3000
}

variable "container_cpu" {
  description = "CPU allocated to each frontend/backend Container App replica."
  type        = number
  default     = 0.25
}

variable "container_memory" {
  description = "Memory allocated to each frontend/backend Container App replica."
  type        = string
  default     = "0.5Gi"
}

variable "container_min_replicas" {
  description = "Minimum replicas for frontend/backend Container Apps."
  type        = number
  default     = 0
}

variable "container_max_replicas" {
  description = "Maximum replicas for frontend/backend Container Apps."
  type        = number
  default     = 1
}

variable "postgres_admin_username" {
  description = "PostgreSQL administrator username."
  type        = string
  default     = "taskflowadmin"
  sensitive   = true

  validation {
    condition     = can(regex("^[A-Za-z][A-Za-z0-9_]{2,62}$", var.postgres_admin_username)) && !contains(["postgres", "azure_superuser", "azure_pg_admin", "admin", "administrator", "root", "guest", "public"], lower(var.postgres_admin_username))
    error_message = "postgres_admin_username must start with a letter, contain only letters, numbers or underscore, have 3-63 characters, and avoid reserved names."
  }
}

variable "postgres_admin_password" {
  description = "PostgreSQL administrator password. Provide only via terraform.tfvars or TF_VAR_postgres_admin_password."
  type        = string
  sensitive   = true

  validation {
    condition     = length(var.postgres_admin_password) >= 16
    error_message = "postgres_admin_password must have at least 16 characters."
  }
}

variable "postgres_version" {
  description = "PostgreSQL Flexible Server major version."
  type        = string
  default     = "16"
}

variable "postgres_sku_name" {
  description = "PostgreSQL Flexible Server SKU for the lab."
  type        = string
  default     = "B_Standard_B1ms"
}

variable "postgres_storage_mb" {
  description = "PostgreSQL storage size in MiB."
  type        = number
  default     = 32768
}

variable "postgres_zone" {
  description = "PostgreSQL Flexible Server Availability Zone. Set explicitly to avoid drift after Azure selects a zone during provisioning."
  type        = string
}

variable "redis_image" {
  description = "Official Redis image used by the Redis Container App."
  type        = string
  default     = "redis:7-alpine"
}

variable "redis_cpu" {
  description = "CPU allocated to the Redis Container App replica."
  type        = number
  default     = 0.25
}

variable "redis_memory" {
  description = "Memory allocated to the Redis Container App replica."
  type        = string
  default     = "0.5Gi"
}
