# `@centralis/mfe-status` (Vue 3 Microfrontend)

Isolated **Vue 3 + TypeScript + Vite** microfrontend module displaying Centralis workspace service status and interactive platform announcements.

## Integration into `@centralis/web` (React Host)

- Built independently with `npm run build --workspace=@centralis/mfe-status`, outputting static assets to `dist/` and copying them into `apps/web/public/mfe-status/`.
- Mounted inside the React workspace (`apps/web/src/components/MicrofrontendStatusPanel.tsx`) via an isolated iframe (`./mfe-status/index.html`, overridable via `VITE_MFE_STATUS_URL`), preserving the light high-contrast palette (`#F7F5F0`, `#D9D4C7`, `#B4502A`, `#1F2328`).

## Local Commands

```bash
npm run dev --workspace=@centralis/mfe-status
npm run build --workspace=@centralis/mfe-status
npm run test --workspace=@centralis/mfe-status
```
