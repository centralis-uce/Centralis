# Rendering strategies demos (CENT-84)

Runnable Next.js app that shows the difference between CSR, SSR, SSG and ISR. Every page prints
the time at which its HTML was produced, so the strategy can be seen by reloading the page.
Jamstack is covered by `apps/poc-astro-jamstack` and the CSR single page app is `apps/web`.

## Run it

Static behavior only exists in a production build. `npm run dev` re-renders every page on every
request, so SSG and ISR look like SSR in development.

```bash
cd apps/rendering-demos
npm install
npm run build
npm run start -- -p 3100      # http://localhost:3100
```

## What to observe

| Strategy | Route | HTML is generated | Reloading the page | Used in Centralis for |
|---|---|---|---|---|
| CSR | `/csr` | In the browser | Shows "Loading..." and then a new time. The time is not in the page source. | The private study workspace (`apps/web`) |
| SSR | `/ssr` | On the server, every request | A new time on every reload | Pages that must be fresh and indexable |
| SSG | `/ssg` | At build time | The same time until the next build | Landing page, syllabus, documentation |
| ISR | `/isr` | At build time, then every 10 s | Same time for up to 10 s, then a new one | Catalog of faculty documents |
| Jamstack | `apps/poc-astro-jamstack` | At build time, API calls from the browser | Static files served from a CDN or S3 | Public marketing pages |

Check what a search engine receives (the HTML before JavaScript runs):

```bash
curl -s http://localhost:3100/ssr | grep -o "20[0-9-]*T[0-9:.]*Z"   # a timestamp: server rendered
curl -s http://localhost:3100/csr | grep -o "20[0-9-]*T[0-9:.]*Z"   # nothing: rendered in the browser
```

## Jamstack (Astro)

```bash
cd apps/poc-astro-jamstack
npm install
npm run build        # writes static HTML into dist/
npm run preview
```

## Trade-offs

| | CSR | SSR | SSG | ISR |
|---|---|---|---|---|
| First paint | Slow (waits for JavaScript) | Fast | Fastest | Fastest |
| Data freshness | Always fresh | Always fresh | Only at build | Seconds old |
| SEO | Weak | Strong | Strong | Strong |
| Server cost | None (static files + API) | One render per request | None | Occasional render |
| Hosting | S3 / CDN | Node server | S3 / CDN | Node server or platform |
