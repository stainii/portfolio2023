#!/bin/bash
# Downloads the content of the portfolio from S3, for example on a new computer.
# Shows the changes first, and only downloads after a "y". Never deletes local files.
set -euo pipefail

content="${PORTFOLIO_CONTENT:-$HOME/app/portfolio}"
export AWS_REGION=eu-west-1 AWS_PAGER=""

output() {
  aws cloudformation describe-stacks --stack-name PortfolioStack \
    --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text
}
config_bucket=$(output PortfolioConfigBucketName)
data_bucket=$(output PortfolioDataBucketName)

sync_all() {
  aws s3 sync "s3://$config_bucket" "$content/markdown" --exclude "*.DS_Store" "$@" &&
    aws s3 sync "s3://$data_bucket/resources" "$content/resources" --exclude "*.DS_Store" "$@"
}

changes=$(sync_all --dryrun)
if [ -z "$changes" ]; then
  echo "Nothing to download: $content has everything."
  exit 0
fi

echo "$changes"
echo "Files that already exist in $content are overwritten."
read -r -p "Download these files? [y/N] " answer
[ "$answer" = y ] || { echo "Nothing downloaded."; exit 0; }

mkdir -p "$content"
if ! sync_all; then
  echo "The download is not complete. Run this again before you upload: an upload deletes what is missing here." >&2
  exit 1
fi
