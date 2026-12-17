# Centralis — AWS Network Architecture and Port Matrix

This document describes the AWS network topology for the **QA** (`test`) and **Production** (`main`) environments, traffic flow from Cloudflare to containers on EC2 (`/home/ubuntu/Centralis`), and the port and security group access matrix.

---

## 1. Network Topology Diagram (Mermaid)

```mermaid
flowchart LR
    Client["Web / Mobile Client"] -->|HTTPS 443| CF["Cloudflare Edge (DNS + Proxy + TLS)"]

    subgraph AWS["AWS VPC (us-east-1)"]
        subgraph ALB_Layer["Load Balancing Layer (centralis-alb-sg)"]
            ALB["Application Load Balancer (QA / Prod)<br/>Current listeners: HTTP 80, HTTP 8080<br/>Target listener: HTTPS 443"]
            TG_WEB["Web Target Groups<br/>centralis-tg-web-qa / prod (:80)"]
            TG_API["API Target Groups<br/>centralis-tg-api-qa / prod (:8080)"]
        end

        subgraph EC2_Host["EC2 Ubuntu Instance (/home/ubuntu/Centralis) — centralis-ec2-sg"]
            subgraph DockerNet["Internal Docker Network: centralis-net (bridge)"]
                WEB["centralis-web (Nginx)<br/>Port 80 (in preparation)"]
                API["centralis-api (Spring Boot)<br/>Port 8080 (/actuator/health)"]
                PG[("centralis-postgres (PostgreSQL 15)<br/>Port 5432 (127.0.0.1)<br/>Volume: centralis_pgdata")]
                CHROMA[("centralis-chroma (ChromaDB)<br/>Port 8000 (127.0.0.1)<br/>Volume: centralis_chromadata")]
            end
        end
    end

    CF -->|"HTTP 80 / 8080 (HTTPS 443 after listener activation)"| ALB
    ALB -->|Routes /*| TG_WEB
    ALB -->|"Routes /api/*, /actuator/*"| TG_API
    TG_WEB -->|"TCP 80 (ALB SG only)"| WEB
    TG_API -->|"TCP 8080 (ALB SG only)"| API
    API -->|"JDBC TCP 5432"| PG
    API -->|"HTTP TCP 8000"| CHROMA

```
## 2. Port and Access Control Matrix

### 2.1. Perimeter and Load Balancer Layer (`centralis-alb-sg`)

| Port | Protocol | Current Source | Target Source (CENT-142 Hardening) | Destination | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **80** | TCP (HTTP) | `0.0.0.0/0` | Cloudflare Prefix Lists (IPv4 / IPv6) | ALB (`qa` / `prod`) | Incoming HTTP traffic and routing to `centralis-tg-web-*`. |
| **443** | TCP (HTTPS) | Pending listener | Cloudflare Prefix Lists (IPv4 / IPv6) | ALB (`qa` / `prod`) | TLS termination for encrypted traffic from the Cloudflare proxy. |
| **8080** | TCP (HTTP) | `0.0.0.0/0` | Restricted to Cloudflare / internal per ALB routing | ALB (`qa` / `prod`) | Listener to `centralis-tg-api-*` while path-based routing is consolidated. |

### 2.2. EC2 Instance (`centralis-ec2-sg`)

| Port | Protocol | Allowed Source | Service / Container | Health Check | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **22** | TCP (SSH) | Admin / bastion IP | SSH daemon (`ubuntu`) | N/A | Remote administration and automated deployment via GitHub Actions in `/home/ubuntu/Centralis`. |
| **80** | TCP (HTTP) | `centralis-alb-sg` | `centralis-web` (Nginx) | `/` | Serves the built frontend (`apps/web`) once enabled in Compose. |
| **8080** | TCP (HTTP) | `centralis-alb-sg` | `centralis-api` (Spring Boot) | `/actuator/health` | Primary Centralis API. |

### 2.3. Internal Docker Services (`centralis-net`)

These services **are not exposed** in the EC2 Security Group to the internet or to the ALB; they listen only on `127.0.0.1` on the host and inside the `centralis-net` bridge network.

| Container | Internal Port | Host Binding | Allowed Source | Persistence | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `centralis-postgres` | `5432` | `127.0.0.1:5432` | Containers in `centralis-net` only (`centralis-api`) | Volume `centralis_pgdata` (`/var/lib/postgresql/data`) | Primary relational database (`centralis_db`). |
| `centralis-chroma` | `8000` | `127.0.0.1:8000` | Containers in `centralis-net` only (`centralis-api`) | Volume `centralis_chromadata` (`/chroma/chroma`) | Vector database for semantic search (RAG). |
