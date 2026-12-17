# CENT-49 - Local PoCs (GraphQL/WebSockets and PostgreSQL + ChromaDB)

Hello World proofs of concept for the Centralis technical report.
Nothing here is imported by the production API.

## Setup (once)

```bash
cd apps/api/poc
python -m venv .venv
source .venv/Scripts/activate      # Git Bash on Windows (Linux/macOS: .venv/bin/activate)
pip install -r requirements.txt
```

## PoC 1 - GraphQL and WebSockets

```bash
uvicorn graphql_ws.server:app --port 8000
```

1. GraphQL query (HTTP):
   ```bash
   curl -X POST http://localhost:8000/graphql \
     -H "Content-Type: application/json" \
     -d '{"query":"{ hello(name: \"Centralis\") }"}'
   ```
   Expected: `{"data":{"hello":"Hello, Centralis!"}}`
2. GraphQL subscription (WebSocket): open `http://localhost:8000/graphql`
   (GraphiQL) and run `subscription { ticker(limit: 3) }`.
   Expected: values `1`, `2`, `3`, one per second.
3. Raw WebSocket echo (second terminal): `python graphql_ws/ws_client.py`
   Expected: `received: echo: hello` and `received: echo: centralis`.

## PoC 2 - PostgreSQL + ChromaDB hybrid query

PostgreSQL holds the structured data (subject, title). ChromaDB holds the
embeddings. The hybrid query filters in SQL first and then ranks semantically.

```bash
export POC_DB_PASSWORD=<any-local-password>
docker compose -f docker-compose.poc.yml up -d
python hybrid/hybrid_query.py
```

Expected: three numbered steps ending with documents 3 and 2 (the database
ones most related to faster queries). The first run downloads a small
embedding model, so it needs internet.

Stop and clean up: `docker compose -f docker-compose.poc.yml down`.

## Why these technologies

- GraphQL: the client asks for exactly the fields it needs (web, mobile, desktop).
- WebSockets: push updates (e.g. document processing progress) without polling.
- PostgreSQL + ChromaDB: relational rules and RLS stay in SQL; semantic search
  (RAG) stays in the vector store.
