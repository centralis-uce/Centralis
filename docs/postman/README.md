# Centralis Postman & Insomnia Guide (CENT-190)

## Files Included
- `Centralis_API_Collection.postman_collection.json` — Postman v2.1 collection covering Health, Sentry Diagnostic, Auth, Documents, Quota, Subjects, AI/ChromaDB RAG, Webhooks, GraphQL, SOAP, and Admin.
- `Centralis_Local.postman_environment.json` — Local Docker / Maven (`http://localhost:8080`)
- `Centralis_QA.postman_environment.json` — Official QA Subdomain (`https://grupo8qa.programacionwebuce.net`)
- `Centralis_Prod.postman_environment.json` — Official Production Subdomain (`https://grupo8prod.programacionwebuce.net`)

## Quick Start
1. Open **Postman** (or **Insomnia**) → **Import** all 4 JSON files from `docs/postman/`.
2. Select the target environment (`Centralis — Local`, `Centralis — QA (Cloudflare)`, or `Centralis — Production (Cloudflare)`).
3. Fill in your local `password` (and `webhookSecret` if testing webhooks) in the Postman Environment UI—secrets are intentionally blank in Git.
4. Run **2. Auth → Register** (first time) and **2. Auth → Login**. The Login test script automatically stores the JWT into `{{token}}`.
5. Run any protected REST, GraphQL (`/graphql`), SOAP (`/api/soap/quota`), or RAG (`/api/v1/ai/rag-query`) request.
