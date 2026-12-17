# Centralis Web Frontend (`apps/web`)

Official React + Vite + Tailwind CSS frontend for the **Centralis Academic RAG Study Assistant** (Faculty of Engineering and Applied Sciences — Universidad Central del Ecuador).

---

## 1. Setup & Verification Commands

```bash
cd apps/web
npm ci            # Install exact locked dependencies
npm run dev       # Start local Vite dev server on http://localhost:3000
npm run lint      # Run ESLint across all TypeScript/JavaScript files
npm run build     # Type-check (tsc) and generate production bundle in dist/
npm run preview   # Preview production dist/ bundle locally
```

---

## 2. ESLint & Code Quality Conventions (`CENT-62`)

Configured in `eslint.config.js` and enforced in CI (`ci-quality.yml`):

* **Quotes:** Single quotes (`'...'`) enforced via `quotes: ['error', 'single']`.
* **Semicolons:** Mandatory semicolons (`;`) enforced via `semi: ['error', 'always']`.
* **Naming:** `camelCase` for variables, functions, and object properties (`camelcase: ['error', { properties: 'always' }]`); `PascalCase` for React components.
* **File Length Limit:** Every `.ts`, `.tsx`, `.js`, and `.jsx` file under `apps/web` must be **<= 100 lines**.
* **Stateless Root (`App.tsx`):** Zero `useState` hooks in `App.tsx`. View switching is managed globally via Zustand (`useUiStore`) without external router bloat.
* **JSX Composition:** `children` is reserved strictly for container components (`AppShell`, `ProtectedRoute`); leaf components (`Header`, `Hero`, `CourseInfo`, `Footer`, `DocumentCard`) use self-closing tags.
* **Stable List Keys:** All `.map()` iterations use immutable `doc.id` keys (`key={doc.id}`).

---

## 3. Client-Side Zod Validation Coverage

All user inputs are validated by Zod schemas before any HTTP request is dispatched:

| Form / Feature | Schema File | Enforced Rules |
| :--- | :--- | :--- |
| Institutional Login | `src/data/authSchema.ts` | `@uce.edu.ec` domain suffix, password `>= 8` chars, `mode: 'onTouched'` |
| Institutional Register | `src/data/authSchema.ts` | `@uce.edu.ec` domain, full name `>= 3` chars, career selection |
| Document Search Filter | `src/data/filterSchema.ts` | Max 80 chars, alphanumeric + hyphen/space regex |
| PDF Upload & Quota | `src/data/uploadSchema.ts` | `.pdf` file extension, course code format (`ISW-702`), plan size cap |

---

## 4. Component & Folder Structure

```text
apps/web/
├── eslint.config.js
├── package.json
├── docs/screenshots/              # UI screenshots for Sprint 2 review
└── src/
    ├── App.tsx                    # Stateless root shell (zero useState)
    ├── components/
    │   ├── AppShell.tsx           # Persistent layout shell (WEB-01..07)
    │   ├── ProtectedRoute.tsx     # Zustand-backed auth & landing guard
    │   ├── CentralisLogo.tsx      # Terracotta & Amber brand SVG mark
    │   ├── Header.tsx             # Top search bar, Upload CTA & avatar
    │   ├── Sidebar.tsx            # Full-height desktop navigation
    │   ├── MobileNav.tsx          # Bottom tab bar for mobile viewports
    │   ├── Hero.tsx               # Institutional hero banner
    │   ├── CourseInfo.tsx         # FICA-UCE academic feature cards
    │   ├── Footer.tsx             # Institutional footer
    │   ├── DocumentCard.tsx       # Leaf card with status pills & zero children
    │   ├── DocumentList.tsx       # 3-col .map() grid, course filter & states
    │   ├── AiChatPanel.tsx        # Split PDF reader + cited RAG chat (WEB-04)
    │   ├── QuizzesPanel.tsx       # Interactive practice quiz view (WEB-05)
    │   ├── AccountPlanPanel.tsx   # Account & plan management (WEB-07)
    │   ├── StorageQuotaBar.tsx    # Visual storage progress bar (FREE / PRO)
    │   ├── StorageUpgradeModal.tsx# Simulated PayPal/Stripe 3-step checkout
    │   ├── PdfUploadForm.tsx      # Zod-validated upload + quota gate
    │   ├── LoginForm.tsx          # Institutional login form
    │   └── RegisterForm.tsx       # Institutional registration form
    ├── data/
    │   ├── plans.js               # Single source of truth for storage quotas
    │   ├── documents.js           # Decoupled PERSONAL_DOCUMENTS & FACULTY_DOCUMENTS
    │   ├── authSchema.ts          # Zod schemas for Login & Register
    │   ├── filterSchema.ts        # Zod schema for search filter
    │   └── uploadSchema.ts        # Zod schema for PDF uploads
    ├── hooks/
    │   └── useDocumentMode.ts     # Custom hook for repository mode
    ├── pages/
    │   ├── LandingPage.tsx
    │   ├── AuthPage.tsx
    │   └── StudyWorkspacePage.tsx
    ├── services/
    │   └── apiClient.ts           # Pre-configured Axios client + JWT interceptor
    └── store/
        ├── useAuthStore.ts        # Auth session, plan tier & usedStorageMb
        └── useUiStore.ts          # Active view & repository mode
```

---

## 5. UI Screenshots (`docs/screenshots/`)

1. **Institutional Login (`@uce.edu.ec`):** `docs/screenshots/login.png`
2. **Document Library (Personal / Faculty Tabs):** `docs/screenshots/library.png`
3. **Study Workspace & Storage Quota Bar:** `docs/screenshots/workspace.png`
