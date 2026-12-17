# Centralis — End-to-End CI/CD, Unit Testing & Production Release Workflow

This document defines the complete software delivery lifecycle for **Centralis** (`centralis-uce/Centralis`), from Jira ticket creation and local IDE debugging to automated Turborepo testing, Docker Hub publishing, QA validation, and instructor-approved Production release (`CENT-132` / `CENT-148`).

---

## 1. End-to-End Delivery & Release Flow (Mermaid)

```mermaid
flowchart TD
    J["1. Jira Ticket<br/>(CENT-XX · In Progress)"] --> B["2. Create Feature Branch<br/>feature/CENT-XX-short-desc<br/>(from develop)"]
    B --> DEV["3. Implement Code &amp; Unit Tests<br/>(Turborepo: /apps &amp; /packages)"]
    DEV --> DBG["4. Local Validation &amp; Live IDE Debug<br/>launch.json Breakpoints + npx turbo run test"]
    DBG -->|"Tests Fail"| DEV
    DBG -->|"100% Pass"| PR1["5. Open Pull Request -&gt; develop / test (QA)<br/>Jira Status: In Review<br/>(Keep feature/* branch)"]

    PR1 --> GHA_PR["6. GitHub PR Quality Gates<br/>Branch Guard · CI Quality · Jira Link<br/>+ npx turbo run test"]
    GHA_PR -->|"Blocked"| DEV
    GHA_PR -->|"Approved &amp; Merged"| CD_QA["7. GitHub Actions CI/CD (test branch)<br/>docker build &amp; push :qa -&gt; Docker Hub<br/>Sync Web / Deploy EC2 QA"]

    CD_QA --> QA_VAL["8. QA Environment Verification<br/>Cloudflare QA Subdomain (HTTPS)<br/>/actuator/health 200 UP · Swagger QA 200"]
    QA_VAL --> PR2["9. Formal Production PR (test -&gt; main)<br/>Assigned EXCLUSIVELY to Instructor Juampa"]
    PR2 -->|"Juampa Reviews &amp; Approves"| CD_PROD["10. Production Release (main)<br/>docker build &amp; push :prod -&gt; Production Deploy<br/>Tag Release · Swagger Blocked (404)"]
    CD_PROD --> CLEAN["11. Post-Release Cleanup<br/>Prune merged feature/* branches<br/>Update Jira Ticket -&gt; Done"]
```

---

## 2. Stage-by-Stage Responsibilities & Quality Gates

| Stage | Trigger / Actor | Mandatory Checks &amp; Artifacts | Branch Policy |
| :--- | :--- | :--- | :--- |
| **1. Planning &amp; Branching** | Developer + Jira (`CENT-XX`) | Move ticket to `In Progress`; branch from `develop` using `feature/CENT-XX-description` or `fix/CENT-XX-description`. | Never commit directly to `develop`, `test`, or `main`. |
| **2. Local Debug &amp; Unit Tests** | Developer IDE (`.vscode/launch.json`) | Set breakpoints in endpoints/components and unit tests; run `npx turbo run lint` and `npx turbo run test` locally. | Conventional Commits referencing `CENT-XX`. |
| **3. PR Gate (`feature/*` → `develop`)** | GitHub Actions (`branch-guard`, `ci-quality`, `jira-link`) | All 3 PR checks pass + peer review approval. | **Do not delete `feature/*` branches** before Production approval. |
| **4. QA Promotion (`develop` → `test`)** | DevOps (`ci-cd.yml`) | Runs `npx turbo run test` (`npm run lint`, `npm run build`, `mvn test -B`). Halts immediately if any test fails. | Permanent `test` branch drives QA. |
| **5. QA Deployment &amp; Verification** | GitHub Actions + AWS/Cloudflare | Builds &amp; pushes `:qa` image to Docker Hub, deploys to QA, validates HTTPS subdomain and `/actuator/health` (`200 UP`). | `test` stays synchronized with QA. |
| **6. Production PR (`test` → `main`)** | DevOps / Scrum Master → **Instructor Juampa** | Formal PR containing QA verification evidence, assigned **exclusively to Instructor Juampa** for final sign-off. | `main` is strictly protected; only Juampa approves Production merges. |
| **7. Production Release &amp; Cleanup** | GitHub Actions (`main`) + DevOps | Publishes `:prod` image, deploys Production, blocks Swagger (`HTTP 404`), prunes merged `feature/*` branches, and marks Jira `Done`. | Permanent branches (`develop`, `test`, `main`) are never deleted. |

---

## 3. Core Enforcement Rules
1. **No Blind AI Code:** Every team member must demonstrate live step-by-step IDE debugging (`.vscode/launch.json` / browser breakpoints) on both application code and unit tests.
2. **Test-Gated CI/CD:** Docker image builds and cloud deployments only execute after `npx turbo run test` passes 100%.
3. **Perimeter &amp; Branch Protection:** AWS origin IPs are hidden behind Cloudflare HTTPS subdomains, and direct pushes/merges to `main` are blocked for all students.
