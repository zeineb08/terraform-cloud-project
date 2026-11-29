output "application_url" {
  description = "Application URL through the ALB"
  value       = "http://${module.load_balancer.alb_dns_name}"
}

output "alb_dns_name" {
  value = module.load_balancer.alb_dns_name
}

output "asg_name" {
  value = module.compute.asg_name
}

output "rds_endpoint" {
  value = module.database.db_endpoint
}

output "storage_bucket" {
  value = module.storage.bucket_name
}