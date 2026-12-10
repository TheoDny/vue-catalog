/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_PUBLIC_MEDIA_BASE_URL: string
  readonly VITE_ADMIN_EMAIL?: string
  readonly VITE_ADMIN_PASSWORD?: string
  readonly VITE_APP_SEED_PASSWORD?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
