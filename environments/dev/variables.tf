variable "project_name" {
  description = "Project name"
  type        = string
  default     = "cloud5"
}

variable "environment" {
  description = "Environment name"
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "test", "prod"], var.environment)
    error_message = "Environment must be dev, test or prod."
  }
}

variable "owner" {
  description = "Project owner"
  type        = string
  default     = "student"
}

variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}

variable "vpc_cidr" {
  description = "VPC IPv4 CIDR"
  type        = string
  default     = "10.20.0.0/16"
}

variable "instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.micro"
}

variable "min_size" {
  type    = number
  default = 2
}

variable "max_size" {
  type    = number
  default = 2
}

variable "desired_size" {
  type    = number
  default = 2
}

variable "db_instance_class" {
  description = "RDS DB instance class"
  type        = string
  default     = "db.t3.micro"
}

variable "db_name" {
  type    = string
  default = "incidenthub"
}

variable "db_username" {
  type      = string
  sensitive = true
  default   = "appuser"
}

variable "db_password" {
  description = "Database password"
  type        = string
  sensitive   = true
}

variable "enable_nat_gateway" {
  description = "Whether to provision NAT Gateway"
  type        = bool
  default     = false
}

variable "mysql_version" {
  type    = string
  default = "8.0"
}

variable "storage_bucket_name" {
  description = "Globally unique name for the storage bucket"
  type        = string
  default     = "cloud5-zeineb-terraform-storage-2026-zs-8472"
}


variable "bucket_name" {
  type    = string
  default = "cloud5-zeineb-terraform-storage-2026-zs-8472"
}


variable "jwt_secret" {
  description = "JWT signing secret"
  type        = string
  sensitive   = true
}
