#!/usr/bin/env bash
set -euo pipefail

ENV_TAG="${1:-}"
DOCKERHUB_USER="${DOCKERHUB_USERNAME:-bryanflores001}"

if [[ "$ENV_TAG" != "qa" && "$ENV_TAG" != "prod" ]]; then
  echo "Usage: ./deploy.sh <qa|prod>"
  exit 1
fi

echo "=== Deploying Centralis Backend ($ENV_TAG) from $DOCKERHUB_USER ==="

# Retire legacy EC2 web container (frontend now hosted on Amazon S3)
docker stop centralis-web 2>/dev/null || true
docker rm centralis-web 2>/dev/null || true

export DOCKERHUB_USERNAME="$DOCKERHUB_USER"
export IMAGE_TAG="$ENV_TAG"

docker compose pull api
docker compose up -d --no-deps --force-recreate postgres chromadb api

echo "Waiting for API health check..."
sleep 10
curl -fsS http://localhost:8080/actuator/health && echo -e "\nDeployment ($ENV_TAG) successful!"
