#!/usr/bin/env bash

set -euo pipefail

ENVIRONMENT="${1:-dev}"

echo "WARNING: This will destroy environment ${ENVIRONMENT}"

cd "environments/${ENVIRONMENT}"

terraform init

terraform plan -destroy

read -r -p "Are you sure? Type DESTROY to continue: " CONFIRM

if [ "${CONFIRM}" = "DESTROY" ]; then
    terraform destroy
else
    echo "Destroy cancelled."
fi