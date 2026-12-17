# Angular vs React lab (CENT-85)

The Centralis login and library built with Angular, to compare it with the React app in `apps/web`.
It consumes the real Centralis API: `POST /api/auth/login`, `GET /api/documents`, `GET /api/documents/quota`.

## Run it

Requires Node 20.19+, 22.12+ or 24+. Start the API first (port 8080).

```bash
cd labs/angular-vs-react
npm install
npm start            # http://localhost:4200
npm run build        # production build in dist/angular-vs-react/browser
npx ng test --watch=false
```

`npm start` uses `proxy.conf.json`: the dev server forwards `/api` to the backend, so there is no
hardcoded API address in the source and no CORS configuration is needed.
Sign in with a registered `@uce.edu.ec` account (register it from the React app or Swagger).

## Feature parity

| Feature | Angular (this lab) | React (apps/web) |
|---|---|---|
| Pages and routing | `app.routes.ts`, lazy standalone components, functional guard | Zustand view switch (`useUiStore`) |
| Login form and validation | Reactive form + `institutionalEmail` validator | React Hook Form + Zod schema |
| Session | `AuthService` with signals | `useAuthStore` (Zustand) |
| API calls | `HttpClient` + RxJS Observables | Axios + TanStack Query |
| Bearer token | `authInterceptor` (HttpInterceptorFn) | Axios request interceptor |
| Loading and error states | `ViewState` union + `@switch`/`@if` | `isLoading` / `isError` from TanStack Query |

## Architecture comparison

| Topic | Angular | React |
|---|---|---|
| Updating the UI | Change detection. With signals and zoneless mode, only the components that read a changed signal are checked. | Virtual DOM: the component re-renders and React diffs the result against the previous tree. |
| Sharing state | Dependency injection: `inject(AuthService)` gives the same instance to every consumer. | Hooks and Context for local sharing, Zustand for global state. |
| Server data | RxJS gives powerful streams (`forkJoin`, `catchError`, `startWith`), but caching, retries and deduplication must be written by hand. | TanStack Query provides cache, `staleTime`, retries with backoff and background refetch out of the box. |
| Forms | Built into the framework, validators are plain functions. | External libraries; Zod gives one schema shared by client and tests. |
| Structure and tooling | Opinionated: CLI generators, one way to do routing, forms and HTTP. | Flexible: Vite plus the libraries the team chooses, more decisions to document. |
| Testing | `TestBed` and `HttpTestingController` are included. | Vitest and Testing Library, mocks written per test. |

## Benchmark

Both apps are built in production mode. `apps/web` has more features (workspace, uploads, quizzes),
so compare the order of magnitude, not the exact difference.

```bash
# Angular
npm run build && node scripts/sizes.mjs
# React
(cd ../../apps/web && npm run build) && node scripts/sizes.mjs ../../apps/web/dist/assets
# Lines of code of the Angular lab
find src -name "*.ts" -not -name "*.spec.ts" | xargs wc -l | tail -1
```

### Measured results

| File | Raw (KB) | Gzip (KB) |
|---|---:|---:|
| chunk-O5PFJT66.js | 136.7 | 45.9 |
| chunk-7WPHLR6C.js | 86.8 | 24.6 |
| chunk-66H2C3XE.js | 29.1 | 9.3 |
| chunk-LUSRNZRS.js | 35.7 | 9.1 |
| main-HTKXBMH7.js | 2.2 | 1.1 |
| chunk-2IZCXBRU.js | 2.3 | 1.1 |
| chunk-4RGQUMH6.js | 1.7 | 0.9 |
| chunk-CLGBNAKF.js | 0.1 | 0.1 |
| **Total** | **294.6** | **92.2** |


| File | Raw (KB) | Gzip (KB) |
|---|---:|---:|
| react-BNhWkIht.js | 130.8 | 42.1 |
| data-Bmdvnfm9.js | 106.5 | 36.2 |
| forms-BZAXK-8S.js | 89.1 | 25.1 |
| index-C0dK1b0E.js | 37.2 | 11.0 |
| **Total** | **363.6** | **114.5** |
390 total


## Conclusion

Angular gives a complete, consistent toolbox and is a good fit for large teams that want one way of
doing things. React with Vite and TanStack Query gave Centralis a smaller bundle and a better data
layer (cache and retries) with less code, in exchange for choosing and maintaining more libraries.
