#!/bin/bash
# Removes all pages and resources from the CloudFront cache, after a "y".
set -euo pipefail
export AWS_REGION=eu-west-1 AWS_PAGER=""

read -r -p "Clear the CloudFront cache? [y/N] " answer
[ "$answer" = y ] || exit 0

distribution=$(aws cloudformation describe-stack-resource --stack-name PortfolioStack \
  --logical-resource-id PortfolioDistribution \
  --query StackResourceDetail.PhysicalResourceId --output text)
aws cloudfront create-invalidation --distribution-id "$distribution" --paths "/*" \
  --query "Invalidation.Status" --output text
