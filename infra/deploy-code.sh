#!/bin/bash
# Builds the site and deploys the code and the infrastructure. Does not touch the content.
# SAM shows the change set first, and only deploys after a "y".
set -euo pipefail
cd "$(dirname "$0")"

./build-lambda.sh
sam deploy --no-fail-on-empty-changeset
./clear-cache.sh
