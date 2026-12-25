# Centralis Postman & Insomnia Guide (CENT-190)

## Files Included
- `Centralis_API_Collection.postman_collection.json` — Postman v2.1 collection covering Health, Sentry Diagnostic, Auth, Documents, Quota, Subjects, AI/ChromaDB RAG, Webhooks, GraphQL, SOAP, and Admin.
- `Centralis_Local.postman_environment.json` — Local Docker / Maven (`http://localhost:8080`)
- `Centralis_QA.postman_environment.json` — AWS QA (`https://eb3nns9gvk.execute-api.us-east-1.amazonaws.com`)
- `Centralis_Prod.postman_environment.json` — AWS Production (`https://8r6gr6ygl6.execute-api.us-east-1.amazonaws.com`)

## Quick Start
1. Open **Postman** (or **Insomnia**) → **Import** all 4 JSON files from `docs/postman/`.
2. Select the target environment (`Centralis — Local`, `Centralis — QA (AWS)`, or `Centralis — Production (AWS)`).
3. Run **2. Auth → Register** (first time) and **2. Auth → Login**. The Login test script automatically stores the JWT into `{{token}}`.
4. Run any protected REST, GraphQL (`/graphql`), SOAP (`/api/soap/quota`), or RAG (`/api/v1/ai/rag-query`) request.
