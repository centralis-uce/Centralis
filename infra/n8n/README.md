# Centralis n8n Automation & Live RAG Webhook (CENT-248)

Isolated n8n container and importable webhook workflow that forwards external RAG requests to the Centralis Spring Boot API without modifying existing authentication or webhook controllers.

## Files
- `docker-compose.n8n.yml`: Standalone n8n container with persistent `n8n_data` volume and read-only workflow mount.
- `workflows/centralis-rag-webhook.json`: Importable workflow (`POST /webhook/centralis-rag-trigger`) that calls Centralis `/rag-query` and returns the JSON response.
- `.env.n8n.example`: Template of required runtime environment variables.

## Local Startup
```bash
cp infra/n8n/.env.n8n.example infra/n8n/.env.n8n
docker compose -f infra/n8n/docker-compose.n8n.yml --env-file infra/n8n/.env.n8n up -d
```

## Import & Activate Workflow
1. Open `http://localhost:5678` in your browser.
2. Go to **Workflows -> Import from File** and select `infra/n8n/workflows/centralis-rag-webhook.json` (or run `docker exec centralis-n8n n8n import:workflow --input=/workflows/centralis-rag-webhook.json`).
3. Toggle the workflow **Active**.

## Test Webhook Trigger
```bash
curl -s -X POST "http://localhost:${N8N_PORT:-5678}/webhook/centralis-rag-trigger" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -d '{"prompt":"Summarize my latest study notes","topK":5,"useMcp":false}'
```

## Integration Notes
- The existing HMAC-SHA256 document indexing webhook (`POST /api/webhooks/documents`) remains unchanged.
- When integrating into the main stack (`CENT-244`), override `CENTRALIS_API_BASE_URL` and `WEBHOOK_URL` with the active QA/Production hostnames and keep secrets in environment variables.
