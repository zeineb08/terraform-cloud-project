data "aws_availability_zones" "available" {
  state = "available"
}

data "aws_ami" "amazon_linux" {
  most_recent = true
  owners      = ["amazon"]

  filter {
    name   = "name"
    values = ["al2023-ami-2023.*-x86_64"]
  }

  filter {
    name   = "architecture"
    values = ["x86_64"]
  }
}

locals {
  common_tags = {
    Project     = var.project_name
    Environment = var.environment
    Owner       = var.owner
    ManagedBy   = "Terraform"
  }
}

module "network" {
  source = "../../modules/network"

  project_name       = var.project_name
  vpc_cidr           = var.vpc_cidr
  availability_zones = slice(data.aws_availability_zones.available.names, 0, 2)
  enable_nat_gateway = var.enable_nat_gateway
}

module "security" {
  source = "../../modules/security"

  project_name = var.project_name
  vpc_id       = module.network.vpc_id
}

module "load_balancer" {
  source = "../../modules/load-balancer"

  project_name      = var.project_name
  vpc_id            = module.network.vpc_id
  public_subnet_ids = module.network.public_subnet_ids
  alb_sg_id         = module.security.alb_sg_id
}

module "compute" {
  source = "../../modules/compute"

  project_name     = var.project_name
  ami_id           = data.aws_ami.amazon_linux.id
  instance_type    = var.instance_type
  app_sg_id        = module.security.app_sg_id
  app_subnet_ids   = module.network.app_subnet_ids
  target_group_arn = module.load_balancer.target_group_arn

  min_size     = var.min_size
  max_size     = var.max_size
  desired_size = var.desired_size

  environment = var.environment
  aws_region  = var.aws_region

  db_host     = module.database.db_endpoint
  db_name     = module.database.db_name
  db_username = var.db_username

  db_password = var.db_password
  jwt_secret  = var.jwt_secret
}

module "database" {
  source = "../../modules/database"

  project_name      = var.project_name
  db_subnet_ids     = module.network.db_subnet_ids
  db_sg_id          = module.security.db_sg_id
  db_instance_class = var.db_instance_class
  mysql_version     = var.mysql_version
  db_name           = var.db_name
  db_username       = var.db_username
  db_password       = var.db_password
}

module "storage" {
  source = "../../modules/storage"

  bucket_name = var.storage_bucket_name
}