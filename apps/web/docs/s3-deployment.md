# Static build and Amazon S3 deployment (CENT-84)

`apps/web` compiles into a static `dist/` folder. S3 only stores files, so everything the
app needs to know about the backend is injected at build time.

## Build variables

| Variable | Meaning | Example |
|---|---|---|
| `VITE_API_URL` | API base URL (scheme + host, optional stage path). Do not add `/api`. | `https://api.example.com` |
| `VITE_WS_URL` | WebSocket base URL | `wss://api.example.com` |
| `VITE_APP_ENV` | `development`, `qa` or `production` | `qa` |
| `VITE_ALLOWED_DOMAIN` | Institutional email domain | `uce.edu.ec` |

The client adds the `/api/...` paths itself. A value ending in `/api` or `/api/v1` is accepted
and trimmed. Variables are public (they end up in the bundle): never put secrets in them.

## Build and verify locally

```bash
cd apps/web
VITE_API_URL=https://api.example.com VITE_APP_ENV=qa npm run build
npm run preview          # serves dist/ on http://localhost:4173
```

Checks:

- `dist/index.html` and `dist/assets/*` exist, and file names contain a hash (cache busting).
- No local API address is baked into the bundle: `grep -rn "localhost:8080" dist` prints nothing.
- The app is a single page without a router, so no SPA rewrite rule is needed. Nginx already
  falls back to `index.html`; for S3 set it as both the index and the error document.

## Publish to S3 (static website hosting)

1. Enable static website hosting with `index.html` as index and error document.
2. Allow public reads (bucket policy `s3:GetObject` on `arn:aws:s3:::BUCKET/*`) or put CloudFront in front.
3. Upload with cache rules: hashed assets can be cached for a year, `index.html` must not be cached.

```bash
aws s3 sync dist/ s3://BUCKET --delete --exclude index.html \
  --cache-control "public,max-age=31536000,immutable"
aws s3 cp dist/index.html s3://BUCKET/index.html --cache-control "no-cache"
```

## Required API setting

The browser calls the API from the S3 website origin, so that origin must be allowed by CORS.
Add it to the API variable `CORS_ALLOWED_ORIGINS`, for example
`http://BUCKET.s3-website-us-east-1.amazonaws.com`. The S3 website endpoint is HTTP only: if the
page is served over HTTPS (CloudFront), the API must also be HTTPS or the browser blocks it.
