#!/bin/bash
# Uploads the content of the portfolio to S3 and clears the CloudFront cache.
# Shows the changes first, and only uploads after a "y".
set -euo pipefail

content="${PORTFOLIO_CONTENT:-$HOME/app/portfolio}"
stack=PortfolioStack
export AWS_REGION=eu-west-1 AWS_PAGER=""

# "sync --delete" on a wrong or empty folder would empty the buckets
if [ ! -f "$content/markdown/index.yaml" ] || [ -z "$(ls "$content/resources" 2>/dev/null)" ]; then
  echo "No content found in $content" >&2
  exit 1
fi

output() {
  aws cloudformation describe-stacks --stack-name "$stack" \
    --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text
}
config_bucket=$(output PortfolioConfigBucketName)
data_bucket=$(output PortfolioDataBucketName)
distribution=$(aws cloudformation describe-stack-resource --stack-name "$stack" \
  --logical-resource-id PortfolioDistribution \
  --query StackResourceDetail.PhysicalResourceId --output text)

sync_all() {
  aws s3 sync "$content/markdown" "s3://$config_bucket" --delete --exclude "*.DS_Store" "$@"
  aws s3 sync "$content/resources" "s3://$data_bucket/resources" --delete --exclude "*.DS_Store" "$@"
}

changes=$(sync_all --dryrun)
if [ -z "$changes" ]; then
  echo "No changes to upload."
else
  echo "$changes"
  read -r -p "Upload these changes? [y/N] " answer
  [ "$answer" = y ] || { echo "Nothing uploaded."; exit 0; }
  sync_all
fi

read -r -p "Clear the CloudFront cache? [y/N] " answer
[ "$answer" = y ] || exit 0
aws cloudfront create-invalidation --distribution-id "$distribution" --paths "/*" \
  --query "Invalidation.Status" --output text
