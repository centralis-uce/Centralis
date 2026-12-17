/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_WS_URL?: string;
  readonly VITE_APP_ENV?: string;
  readonly VITE_ALLOWED_DOMAIN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
