#!/usr/bin/env bash

set -euo pipefail

REGION="${1:-us-east-1}"

echo "Checking EC2 instances in ${REGION}"

aws ec2 describe-instances \
  --region "${REGION}" \
  --query 'Reservations[*].Instances[*].[InstanceId,State.Name,InstanceType,PublicIpAddress]' \
  --output table

echo "Checking load balancers"

aws elbv2 describe-load-balancers \
  --region "${REGION}" \
  --query 'LoadBalancers[*].[LoadBalancerName,State.Code,DNSName]' \
  --output table

echo "Checking RDS databases"

aws rds describe-db-instances \
  --region "${REGION}" \
  --query 'DBInstances[*].[DBInstanceIdentifier,DBInstanceStatus,DBInstanceClass,PubliclyAccessible]' \
  --output table

echo "Checking NAT Gateways"

aws ec2 describe-nat-gateways \
  --region "${REGION}" \
  --query 'NatGateways[*].[NatGatewayId,State]' \
  --output table