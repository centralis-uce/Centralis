# AWS Infrastructure Security & Architecture Validation (CENT-55)

- **Repository:** `Westnesss/Centralis`
- **Role:** MM (Infrastructure & Operations)
- **Region:** `us-east-1` (N. Virginia)
- **Environments Audited:** QA (`test`) & Production (`main`)

---

## 1. Identity & Access Management (IAM)
- [x] **AWS Academy Compliance:** Both `centralis-ec2-qa` (`i-0e20e415109d567a8`) and `centralis-ec2-prod` (`i-07302c28081849724`) operate strictly under the pre-authorized `LabRole` / `LabInstanceProfile` without creating unauthorized IAM users or static access keys.
- [x] **Secrets Hygiene:** No `.env` files, database passwords, JWT secrets, or `.pem` SSH private keys are committed to the repository (enforced via `.gitignore`). Runtime variables are injected directly on each EC2 host via `~/.env`.

## 2. Network & Security Groups Hardening
- [x] **Application Load Balancer SG (`centralis-alb-sg`):**
  - Inbound TCP `80` (HTTP Web) open (`0.0.0.0/0`).
  - Inbound TCP `8080` (Spring Boot API) open (`0.0.0.0/0`) for API Gateway integration.
  - All unused ports blocked by default.
- [x] **EC2 Instances SG (`centralis-ec2-sg`):**
  - Inbound TCP `22` (SSH) restricted to administrative key-pair authentication (`~/.ssh/centralis-key.pem`).
  - Inbound TCP `80` and `8080` configured to route traffic to Nginx (`centralis-web`) and Spring Boot (`centralis-api`).
  - PostgreSQL (`5432`) isolated inside the host/internal Docker network without public exposure.

## 3. API Gateway & CORS Configuration
- [x] **QA HTTP API (`wh9mfiqce3`):** Routes `ANY /{proxy+}` to `http://centralis-alb-qa-387455905.us-east-1.elb.amazonaws.com:8080/{proxy}` with CORS enabled (`Access-Control-Allow-Origin: *`, headers `Content-Type, Authorization`).
- [x] **Production HTTP API (`swc0qw85tf`):** Routes `ANY /{proxy+}` to `http://centralis-alb-prod-54472196.us-east-1.elb.amazonaws.com:8080/{proxy}` with CORS enabled (`Access-Control-Allow-Origin: *`, headers `Content-Type, Authorization`).

## 4. Availability & Resilience Validation
- [x] **Static Addressing:** Elastic IPs `34.192.171.95` (QA) and `34.200.33.132` (Production) bound to instances so public IPs persist across AWS Academy Lab stop/start cycles.
- [x] **Container Restart Policy:** Both `centralis-web` and `centralis-api` run with `--restart unless-stopped` to auto-recover upon instance boot.
- [x] **Health Checks:** Target Groups (`/` on port `80` and `/actuator/health` on port `8080`) verified in **Healthy (`200 OK`)** state.
