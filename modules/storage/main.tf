# The bucket is created outside Terraform (AWS CLI) because the Learner Lab SCP
# denies s3:GetBucketObjectLockConfiguration, which aws_s3_bucket reads on every refresh.

resource "aws_s3_bucket_versioning" "main" {
  bucket = var.bucket_name

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "main" {
  bucket = var.bucket_name

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_public_access_block" "main" {
  bucket = var.bucket_name

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}