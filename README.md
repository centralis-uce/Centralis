# Centralis

Institutional academic repository for notes, documents, and books for Information Systems Engineering students at Universidad Central del Ecuador (`@uce.edu.ec`), featuring RAG-assisted study tools.

**Course:** Web Programming (FICA-UCE) — Sprint 2 (Week 2)

## 1. Monorepo Structure (3x2 Multi-Platform Matrix)

Centralis delivers **3 client platforms** (`Web`, `Native Mobile .apk`, `Native Desktop .exe/.sh`) across **2 cloud environments** (`QA` on `test` and `Production` on `main`):

```text
Centralis/
|-- .github/workflows/       # CI/CD guards: branch-guard, ci-quality, jira-link
|-- apps/
|   |-- web/                 # Frontend Web (React + Vite + Tailwind CSS + Zod)
|   |-- mobile/              # Native Android Client (.apk via Capacitor)
|   |-- desktop/             # Native Desktop Installer (.exe/.sh via Electron/Tauri)
|   `-- api/                 # Core Backend API (Auth @uce.edu.ec, Documents, Quota)
|-- infra/                   # Docker Compose, PostgreSQL RLS scripts, AWS configs
|-- docs/                    # C4 diagrams, ADRs, and AWS Elastic IPs inventory
|-- .editorconfig
|-- .env.example
|-- .gitignore
`-- README.md
```

## 2. Architecture & Cloud Deployment (AWS Academy & Docker Hub)

- **C4 Architecture:** Context, Container, and Component diagrams plus ADRs are maintained in `docs/`.
- **Container Packaging:** Services use multi-stage `Dockerfile` builds. The web container runs `npm run build` and serves only static files from `dist/` via Nginx (never exposing `src/` or `node_modules/`).
- **Image Registry:** Images are tagged (`:qa` and `:prod`) and pushed to Docker Hub.
- **AWS Academy Infrastructure:** Both `QA` and `Production` run on `t3.small` EC2 instances using `LabRole`, static Elastic IPs, an Application Load Balancer (ALB), and API Gateway, updated via manual SSH container deployment (`docker pull` + `docker run`).

## 3. Local Development Setup (All Team Members)

1. Copy environment variables: `cp .env.example .env`
2. Start local databases/services: `docker compose up -d`
3. Start frontend (`apps/web`): `npm install && npm run lint && npm run dev`

## 4. Git Flow & Commit Governance

- Flow: `feature/CENT-<N>-<short-desc>` -> `develop` -> `test` (QA) -> `main` (Prod).
- Direct pushes to `develop`, `test`, or `main` are blocked by `.github/workflows/branch-guard.yml`.
- Every PR requires at least **1 approving review**, **3/3 passing CI checks**, and branch deletion after merge.
- Conventional Commits: `feat(CENT-42): ...`, `fix(CENT-46): ...`, `docs(CENT-37): ...`.

## 5. Code Quality & ESLint Standards

1. **100% English Compliance:** All code, comments, commits, PRs, READMEs, and Confluence pages must be in English.
2. **ESLint & Formatting:** `PascalCase` for components, `camelCase` for variables/functions, Unix `LF` line endings, and zero ESLint errors (`npm run lint`).
3. **React Rules:** No `useState` in root `App` (isolate state in child components), use `children` only in wrapper components, and validate all inputs/forms with **Zod**.
4. **Repository Hygiene:** Never commit `.env`, `*.pem`, `*.key`, `node_modules/`, `dist/`, `*.apk`, or `*.exe`.
