#!/usr/bin/env bash

set -euo pipefail

ENVIRONMENT="${1:-dev}"

echo "Deploying environment: ${ENVIRONMENT}"

cd "environments/${ENVIRONMENT}"

terraform init

terraform fmt -check

terraform validate

terraform plan -out=tfplan

echo
echo "Review the plan carefully before applying."
read -r -p "Apply this Terraform plan? (yes/no): " CONFIRM

if [ "${CONFIRM}" = "yes" ]; then
    terraform apply tfplan
else
    echo "Deployment cancelled."
    rm -f tfplan
    exit 0
fi

rm -f tfplan

echo "Deployment completed."

terraform output