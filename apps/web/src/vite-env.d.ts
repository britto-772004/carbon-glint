/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  /** URL of the book-a-demo email service (apps/contact). */
  readonly VITE_CONTACT_URL?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
