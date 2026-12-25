# Cloudflare and Security Group lockdown (CENT-141, CENT-142)

Goal: nobody reaches the servers through a public AWS address. Users enter through the official
subdomains, Cloudflare filters the traffic, and the AWS Security Groups only accept Cloudflare.

## Target design

```text
Browser / app  ->  Cloudflare (proxy, WAF, TLS)  ->  ALB :443  ->  EC2 web :80  and  EC2 API :8080
```

- One official subdomain per environment: QA (branch `test`) and Production (branch `main`).
- The ALB listener on 443 routes by path: `/api/*` and `/actuator/*` go to the API target group
  (port 8080), everything else goes to the web target group (port 80). Web and API share one
  origin, so the frontend calls the API with relative URLs (`VITE_API_URL` empty) and CORS is not needed.
- PostgreSQL (5432) and ChromaDB (8000) listen only on the EC2 loopback and are never exposed.

## Cloudflare settings (per subdomain)

1. DNS: a `CNAME` record from the official subdomain to the DNS name of the matching ALB, with the
   orange cloud (proxy) enabled.
2. SSL/TLS mode: **Full (strict)**. Cloudflare then validates the certificate of the origin, so the
   ALB needs an HTTPS listener (443) with a valid certificate: create a Cloudflare Origin CA
   certificate, import it into AWS Certificate Manager and attach it to the listener.
   Keep the private key out of Git and out of chats.
3. Enable "Always Use HTTPS" and set the minimum TLS version to 1.2.

## Security Groups

| Group | Port | Allowed source | Why |
|---|---|---|---|
| ALB group | 443 and 80 | Cloudflare IP ranges (managed prefix lists) | The only public entry |
| EC2 group | 80 and 8080 | The ALB security group | Servers accept the balancer only |
| EC2 group | 22 | Unchanged by this procedure | GitHub Actions deploys over SSH |
| EC2 group | 5432 and 8000 | Nobody | Databases stay local |

Cloudflare publishes its ranges at `https://www.cloudflare.com/ips-v4` and `/ips-v6`. The script
`infra/aws/lock-sg-to-cloudflare.sh` downloads them on every run, stores them in two managed prefix
lists and rewrites the rules of the ALB group.

```bash
SG_ID=<alb-security-group-id> ./infra/aws/lock-sg-to-cloudflare.sh            # dry run
SG_ID=<alb-security-group-id> ./infra/aws/lock-sg-to-cloudflare.sh --apply    # apply
```

Port 8080 on the ALB is only closed when it is listed in `CLOSE_PORTS`. Close it only when no client
(for example an API Gateway integration) still calls the ALB directly on that port.

## Verification

```bash
curl -sI https://<official-subdomain>/ | grep -i -E "^HTTP|cf-ray|server"   # 200 and cf-ray present
curl -sI --max-time 10 http://<alb-dns-name>/                                # must time out
curl -sI --max-time 10 http://<ec2-public-ip>:8080/actuator/health           # must time out
```

## Rollback

If the site stops answering, reopen the port for a moment and review the rule list:

```bash
aws ec2 authorize-security-group-ingress --group-id <alb-security-group-id> \
  --protocol tcp --port 80 --cidr 0.0.0.0/0
```

## Rate Limiting (CENT-186)

- **Spring Boot Application Layer (`RateLimitFilter`):**
  - Uses `request.getRemoteAddr()` by default (`RATE_LIMIT_TRUST_PROXY_HEADERS=false`) to prevent `CF-Connecting-IP` / `X-Forwarded-For` spoofing; enable `RATE_LIMIT_TRUST_PROXY_HEADERS=true` only when the ALB Security Group is locked down to Cloudflare IPs.
  - Bounds memory with TTL eviction (`60s` window, max `10,000` tracked buckets).
  - Enforces stricter sliding-window quotas on `/api/auth/**` (`RATE_LIMIT_AUTH_PER_MINUTE=10`) and general limits on `/api/**` (`RATE_LIMIT_API_PER_MINUTE=60`).
  - Returns `HTTP 429 Too Many Requests` with `Retry-After`, `X-RateLimit-Limit`, and `X-RateLimit-Remaining` headers.
- **Cloudflare Edge WAF Rule (Recommended):**
  - Rule name: `centralis-auth-rate-limit`
  - Expression: `(http.request.uri.path contains "/api/auth/")`
  - Threshold: `10 requests / 1 minute` per IP (`cf.colo.id` / `ip.src`) → Action: **Block (`429 Too Many Requests`)** for 60s.
