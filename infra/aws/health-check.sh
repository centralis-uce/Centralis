#!/usr/bin/env bash
set -euo pipefail

echo "=== Centralis AWS Infrastructure Health Check (CENT-86) ==="

ENDPOINTS=(
  "QA_WEB_S3|http://centralis-web-qa-279204838745.s3-website-us-east-1.amazonaws.com"
  "QA_ALB_API|http://centralis-alb-qa-84135005.us-east-1.elb.amazonaws.com:8080/actuator/health"
  "QA_APIGW|https://eb3nns9gvk.execute-api.us-east-1.amazonaws.com/actuator/health"
  "PROD_WEB_S3|http://centralis-web-prod-279204838745.s3-website-us-east-1.amazonaws.com"
  "PROD_ALB_API|http://centralis-alb-prod-250721904.us-east-1.elb.amazonaws.com:8080/actuator/health"
  "PROD_APIGW|https://8r6gr6ygl6.execute-api.us-east-1.amazonaws.com/actuator/health"
)

FAILED=0
for item in "${ENDPOINTS[@]}"; do
  NAME="${item%%|*}"
  URL="${item##*|}"
  STATUS=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 "$URL" || true)
  if [ "$STATUS" = "200" ]; then
    echo "[OK]   $NAME -> $URL ($STATUS)"
  else
    echo "[FAIL] $NAME -> $URL (HTTP $STATUS)"
    FAILED=1
  fi
done

exit $FAILED
